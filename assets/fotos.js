/* Fotos próprias: lidas de um manifesto, sem sondagens de extensão.
   Para trocar ou adicionar fotos, atualize assets/fotos/fotos.json. */
(() => {
  const MANIFEST = 'assets/fotos/fotos.json';
  const BASE = 'assets/fotos/';

  async function loadManifest() {
    try {
      const res = await fetch(MANIFEST, { cache: 'no-cache' });
      if (!res.ok) return null;
      const data = await res.json();
      return (data && typeof data === 'object') ? data : null;
    } catch (e) {
      return null;
    }
  }

  async function init() {
    const manifest = await loadManifest();
    if (!manifest) return;

    // Fotos que substituem imagens existentes
    document.querySelectorAll('img[data-swap]').forEach(img => {
      const file = manifest[img.dataset.swap];
      if (file) img.src = BASE + file;
    });

    // Galeria: só aparece o que existe no manifesto
    let visible = 0;
    document.querySelectorAll('.gallery-item').forEach(item => {
      const file = manifest[item.dataset.own];
      if (!file) { item.hidden = true; return; }
      item.querySelector('img').src = BASE + file;
      item.hidden = false;
      visible++;
    });

    if (visible > 0) {
      document.getElementById('galeria').hidden = false;
      ['navFotos', 'navFotosMobile'].forEach(id => {
        const link = document.getElementById(id);
        if (link) link.hidden = false;
      });
    }

    // Lightbox con navegación entre fotos reales
    const dialog = document.getElementById('lightbox');
    const lbImg = document.getElementById('lightboxImg');
    const lbCap = document.getElementById('lightboxCaption');
    if (!dialog || !lbImg) return;

    const items = [...document.querySelectorAll('.gallery-item')].filter(i => !i.hidden);
    let current = 0;
    const showAt = i => {
      const fig = items[i];
      if (!fig) return;
      current = i;
      const img = fig.querySelector('img');
      lbImg.src = img.src;
      lbImg.alt = img.alt;
      lbCap.textContent = fig.querySelector('figcaption').textContent;
    };

    document.querySelectorAll('.gallery-open').forEach((btn, idx) => {
      btn.addEventListener('click', () => { showAt(idx); dialog.showModal(); });
    });

    const prev = document.getElementById('lightboxPrev');
    const next = document.getElementById('lightboxNext');
    if (prev) prev.addEventListener('click', () => showAt((current - 1 + items.length) % items.length));
    if (next) next.addEventListener('click', () => showAt((current + 1) % items.length));
    dialog.addEventListener('keydown', e => {
      if (e.key === 'ArrowLeft') { e.preventDefault(); showAt((current - 1 + items.length) % items.length); }
      if (e.key === 'ArrowRight') { e.preventDefault(); showAt((current + 1) % items.length); }
    });

    const close = document.getElementById('lightboxClose');
    if (close) close.addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
  }

  init();
})();
