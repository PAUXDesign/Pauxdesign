// Keep the original reading modes; surface only reachable sections in the index.
(() => {
  const buttons = [...document.querySelectorAll('.cs-toggle-btn')];
  const index = document.querySelector('.cs-index');
  const links = [...document.querySelectorAll('.cs-index-item')];
  function refresh() {
    buttons.forEach(button => button.setAttribute('aria-pressed', String(button.classList.contains('active'))));
    if (index) index.style.display = '';
    links.forEach(link => {
      const section = document.getElementById(link.dataset.section || '');
      link.hidden = !section || getComputedStyle(section).display === 'none';
      if (link.classList.contains('active') && !link.hidden) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }
  new MutationObserver(refresh).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  buttons.forEach(button => button.addEventListener('click', refresh));
  window.addEventListener('scroll', () => {
    links.forEach(link => {
      if (link.classList.contains('active') && !link.hidden) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }, { passive: true });
  refresh();
})();