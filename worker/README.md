# Worker `raily-alerta` (Cloudflare)

Este Worker es el puente entre el sitio y la página de alarma:

```
Sitio (fetch POST /api/alerta)
  ├── pedido enviado:        { "q": 2, "total": "R$ 16,80" }
  ├── clic en enlace wa.me:  { "label": "Pedir pelo WhatsApp" }
  ├── sugerencia enviada:    { "label": "Enviar sugestão" }
  └── prueba de alarma:      { "label": "Prueba de alarma" }
        ↓
Worker raily-alerta (ruta /api/alerta)
        ↓ publica en ntfy.sh (topic raily-pedidos-zu9y8ip659789fsaifk7)
        ↓
alarma-m4k7x9q2w5n8.html (EventSource SSE a ntfy.sh/<topic>/sse)
        ↓
suenan las campanas (ding-dong) en el portátil
```

## Archivo

- `raily-alerta.js`: código del Worker (módulo ES, `export default { fetch }`).

## Despliegue

El Worker está desplegado aparte del repositorio (no se publica con GitHub Pages).
Para actualizarlo se puede pegar el contenido de `raily-alerta.js` en el editor del
Worker `raily-alerta` en el panel de Cloudflare (Workers & Pages → raily-alerta),
o desplegarlo con Wrangler:

```bash
npx wrangler deploy raily-alerta.js --name raily-alerta --route "deliciasdaraily.com.br/api/alerta*"
```

La ruta `deliciasdaraily.com.br/api/alerta` debe estar asociada al Worker. El
proxy de Cloudflare para el dominio debe seguir activo (el sitio es estático en
GitHub Pages y el Worker intercepta solo `/api/alerta`).

## Comportamiento

- Solo acepta `POST` en `/api/alerta`; cualquier otra ruta da `404` y otro método `405`.
- Con `q` arma el aviso de pedido: `Nuevo pedido: N pudim(ns) · total. Revisa WhatsApp.`
- Con `label` (clic en WhatsApp, sugerencia o prueba) arma: `<label>. Revisa WhatsApp.`
- Publica en ntfy con prioridad 5 y tag `rotating_light`.
- Reintenta hasta 3 veces: primero JSON a `https://ntfy.sh/`, y si falla, texto plano
  directo al topic con cabeceras `Title`, `Priority` y `Tags`.
- Responde `200` con `Cache-Control: no-store` (aunque falle ntfy, responde `ok`/`queued`
  para no romper la navegación del usuario).

## Prueba rápida

```bash
curl -X POST https://deliciasdaraily.com.br/api/alerta \
  -H "Content-Type: application/json" \
  -d '{"label":"Prueba de alarma"}'
```

Debe responder `ok` y sonar la alarma si la página de alarma está activada.
