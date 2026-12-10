/* Fotos propias: el sitio las detecta al cargar y usa las que existan. */
(() => {
  const EXT = ['webp', 'jpg', 'png'];
  const BASE = 'assets/fotos/';

  const probe = name => new Promise(resolve => {
    let i = 0;
    const next = () => {
      if (i >= EXT.length) return resolve(null);
      const src = BASE + name + '.' + EXT[i++];
      const img = new Image();
      img.onload = () => resolve(src);
      img.onerror = next;
      img.src = src;
    };
    next();
  });

  async function init() {
    await Promise.all([...document.querySelectorAll('img[data-swap]')].map(async img => {
      const src = await probe(img.dataset.swap);
      if (src) {
        img.src = src;
        if (img.dataset.swap === 'hero') {
          const cap = document.getElementById('heroCaption');
          if (cap) cap.textContent = 'Foto da Delícias da Raily';
        }
      }
    }));

    const items = [...document.querySelectorAll('.gallery-item')];
    const found = await Promise.all(items.map(async item => {
      const src = await probe(item.dataset.own);
      if (!src) { item.hidden = true; return false; }
      const img = item.querySelector('img');
      img.src = src;
      item.hidden = false;
      return true;
    }));

    if (found.some(Boolean)) {
      document.getElementById('galeria').hidden = false;
      ['navFotos', 'navFotosMobile'].forEach(id => {
        const navLink = document.getElementById(id);
        if (navLink) navLink.hidden = false;
      });
    }

    const dialog = document.getElementById('lightbox');
    const lbImg = document.getElementById('lightboxImg');
    const lbCap = document.getElementById('lightboxCaption');
    document.querySelectorAll('.gallery-open').forEach(btn => {
      btn.addEventListener('click', () => {
        const fig = btn.closest('.gallery-item');
        const img = fig.querySelector('img');
        lbImg.src = img.src;
        lbImg.alt = img.alt;
        lbCap.textContent = fig.querySelector('figcaption').textContent;
        dialog.showModal();
      });
    });
    document.getElementById('lightboxClose').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
  }

  init();
})();
