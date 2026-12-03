(() => {
  'use strict';
  const image = document.querySelector('.hero-photo[data-animation]');
  const button = document.querySelector('#hero-motion-toggle');
  if (!image || !button) return;
  const still = image.getAttribute('src');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let paused = false;
  let failed = false;
  function update() {
    const playing = !motion.matches && !paused && !failed;
    image.src = playing ? image.dataset.animation : still;
    button.hidden = motion.matches || failed;
    button.textContent = playing ? 'Pause animation' : 'Play animation';
    button.setAttribute('aria-label', button.textContent);
  }
  button.addEventListener('click', () => {
    paused = !paused;
    update();
  });
  image.addEventListener('error', () => {
    if (image.getAttribute('src') === still) return;
    failed = true;
    update();
  });
  motion.addEventListener('change', update);
  update();
})();
