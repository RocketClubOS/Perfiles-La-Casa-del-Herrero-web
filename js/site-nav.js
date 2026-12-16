(() => {
  const header = document.querySelector('.herrero-header');
  if (!header) return;

  const toggle = header.querySelector('.herrero-toggle');
  const links = header.querySelector('.herrero-links');
  const close = () => toggle.setAttribute('aria-expanded', 'false');
  header.dataset.interactive = '';

  toggle.addEventListener('click', () => {
    const open = toggle.getAttribute('aria-expanded') === 'true';
    toggle.setAttribute('aria-expanded', String(!open));
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      close();
      toggle.focus();
    }
  });
  document.addEventListener('pointerdown', (event) => {
    if (!header.contains(event.target)) close();
  });
  header.addEventListener('focusout', (event) => {
    if (!header.contains(event.relatedTarget)) close();
  });
  links.addEventListener('click', close);
  window.matchMedia('(max-width: 1219px)').addEventListener('change', close);
  window.addEventListener('pageshow', close);
})();

