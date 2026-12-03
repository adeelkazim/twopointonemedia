(() => {
  'use strict';
  const cards = [...document.querySelectorAll('.photo-card')];
  const dialog = document.querySelector('#photo-viewer');
  if (!cards.length || !dialog || typeof dialog.showModal !== 'function') return;
  const image = document.querySelector('#viewer-image');
  const title = document.querySelector('#viewer-title');
  const status = document.querySelector('#viewer-status');
  let active = 0, opener = null, previousOverflow = '', touchStart = null;
  function show(index) {
    active = (index + cards.length) % cards.length;
    const card = cards[active];
    const label = card.querySelector('img').alt;
    title.textContent = label;
    image.alt = label;
    image.width = Number(card.dataset.width);
    image.height = Number(card.dataset.height);
    dialog.dataset.loading = 'true';
    status.textContent = 'Loading image…';
    document.querySelector('#viewer-open').href = card.href;
    document.querySelector('#viewer-count').textContent = `${active + 1} / ${cards.length}`;
    image.src = card.href;
  }
  image.addEventListener('load', () => { dialog.dataset.loading = 'false'; status.textContent = ''; });
  image.addEventListener('error', () => { dialog.dataset.loading = 'false'; status.textContent = 'Image could not load. Try Open image in new tab, or choose another photo.'; });
  cards.forEach((card, index) => card.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    opener = card;
    previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    show(index);
    dialog.showModal();
  }));
  document.querySelector('#viewer-close').addEventListener('click', () => dialog.close());
  document.querySelector('#viewer-prev').addEventListener('click', () => show(active - 1));
  document.querySelector('#viewer-next').addEventListener('click', () => show(active + 1));
  dialog.addEventListener('close', () => {
    document.body.style.overflow = previousOverflow;
    opener?.focus({preventScroll:true});
  });
  dialog.addEventListener('click', event => { if (event.target === dialog) {
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  }});
  dialog.addEventListener('keydown', event => {
    if (event.key === 'Tab') {
      const focusable = [...dialog.querySelectorAll('button:not([disabled]), a[href]')];
      const first = focusable[0], last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault(); last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault(); first.focus();
      }
    }
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault(); show(active + (event.key === 'ArrowLeft' ? -1 : 1));
    }
  });
  const stage = document.querySelector('.viewer-stage');
  stage.addEventListener('touchstart', event => {
    touchStart = event.touches.length === 1 ? {x:event.touches[0].clientX, y:event.touches[0].clientY} : null;
  }, {passive:true});
  stage.addEventListener('touchend', event => {
    if (!touchStart || !event.changedTouches.length) return;
    const dx = event.changedTouches[0].clientX - touchStart.x;
    const dy = event.changedTouches[0].clientY - touchStart.y;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) show(active + (dx < 0 ? 1 : -1));
    touchStart = null;
  }, {passive:true});
  stage.addEventListener('touchcancel', () => { touchStart = null; }, {passive:true});
})();
