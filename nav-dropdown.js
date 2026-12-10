(() => {
  const dropdown = document.querySelector('.nav-dropdown');
  if (!dropdown) return;

  if (window.location.protocol === 'file:') {
    dropdown.querySelectorAll('a[data-local-file]').forEach((link) => {
      link.href = new URL(link.dataset.localFile, document.baseURI).href;
    });
  }
  const touchDevice = window.matchMedia('(hover: none) and (pointer: coarse)');
  const externalLinks = dropdown.querySelectorAll('a[target="_blank"]');
  const updateLinkTargets = () => {
    externalLinks.forEach((link) => { link.target = touchDevice.matches ? '_self' : '_blank'; });
  };
  updateLinkTargets();
  touchDevice.addEventListener('change', updateLinkTargets);

  document.addEventListener('click', (event) => {
    if (!dropdown.contains(event.target)) dropdown.open = false;
  });
  dropdown.addEventListener('focusout', (event) => {
    if (event.relatedTarget && !dropdown.contains(event.relatedTarget)) dropdown.open = false;
  });
  dropdown.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && dropdown.open) {
      event.preventDefault();
      dropdown.open = false;
      dropdown.querySelector('summary').focus();
    }
  });

  const nav = document.getElementById('site-nav');
  if (nav) {
    const updateNav = () => nav.classList.toggle('nav--scrolled', window.scrollY > 8);
    updateNav();
    window.addEventListener('scroll', updateNav, { passive: true });
  }
})();
