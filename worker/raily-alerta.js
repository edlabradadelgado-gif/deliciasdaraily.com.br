// Cloudflare Worker: raily-alerta
// Ruta pública: https://deliciasdaraily.com.br/api/alerta (POST)
//
// Recibe avisos del sitio (pedido nuevo, clic en WhatsApp, sugerencia o
// "Prueba de alarma") y los publica en ntfy.sh para que la página de alarma
// (https://deliciasdaraily.com.br/alarma-m4k7x9q2w5n8.html) los reciba por SSE
// y haga sonar las campanas.
//
// El topic NO es un secreto: está visible en la página de alarma pública.
// Si alguna vez llega spam, cambia el topic aquí y en alarma-m4k7x9q2w5n8.html.

const TOPIC = 'raily-pedidos-zu9y8ip659789fsaifk7';
const NTFY = 'https://ntfy.sh/';
const MAX_ATTEMPTS = 3;
const TIMEOUT_MS = 4500;

function clean(value, max) {
  return String(value == null ? '' : value).replace(/\s+/g, ' ').trim().slice(0, max);
}

function buildMessage(data) {
  const q = Math.max(1, Math.min(999, parseInt(data && data.q, 10) || 0));
  if (q) {
    const total = typeof data.total === 'string' ? clean(data.total, 30) : '';
    return {
      title: 'Pedido en la web',
      message: 'Nuevo pedido: ' + q + (q === 1 ? ' pudim' : ' pudins') + (total ? ' \u00b7 ' + total : '') + '. Revisa WhatsApp.',
    };
  }
  const label = clean(data && data.label, 80);
  if (label) {
    return {
      title: 'Aviso en la web',
      message: label + '. Revisa WhatsApp.',
    };
  }
  return null;
}

async function publishJson(payload) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(NTFY, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: ctrl.signal,
    });
    return res.ok;
  } catch (e) {
    return false;
  } finally {
    clearTimeout(timer);
  }
}

// Respaldo: publicar directo en el topic con texto plano y cabeceras de ntfy.
async function publishText(title, message) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(NTFY + TOPIC, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Title': title,
        'Priority': '5',
        'Tags': 'rotating_light',
      },
      body: message,
      signal: ctrl.signal,
    });
    return res.ok;
  } catch (e) {
    return false;
  } finally {
    clearTimeout(timer);
  }
}

export default {
  async fetch(request) {
    const url = new URL(request.url);
    if (url.pathname !== '/api/alerta') {
      return new Response('Not found', { status: 404, headers: { 'Cache-Control': 'no-store' } });
    }
    if (request.method !== 'POST') {
      return new Response('Method not allowed', {
        status: 405,
        headers: { Allow: 'POST', 'Cache-Control': 'no-store' },
      });
    }

    let data = {};
    try {
      const raw = await request.text();
      if (raw.length <= 2000) data = JSON.parse(raw);
    } catch (e) {
      data = {};
    }

    const msg = buildMessage(data);
    if (!msg) {
      return new Response('Bad request', { status: 400, headers: { 'Cache-Control': 'no-store' } });
    }

    const payload = {
      topic: TOPIC,
      title: msg.title,
      message: msg.message,
      priority: 5,
      tags: ['rotating_light'],
    };

    let sent = false;
    for (let attempt = 1; attempt <= MAX_ATTEMPTS && !sent; attempt++) {
      sent = await publishJson(payload);
      if (!sent) sent = await publishText(msg.title, msg.message);
      if (!sent && attempt < MAX_ATTEMPTS) {
        await new Promise((resolve) => setTimeout(resolve, 400 * attempt));
      }
    }

    return new Response(sent ? 'ok' : 'queued', {
      status: 200,
      headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' },
    });
  },
};
