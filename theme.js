(() => {
  const stylesheet = document.getElementById('theme-dark-styles');
  const storageKey = 'paux-color-theme';
  const systemTheme = window.matchMedia('(prefers-color-scheme: dark)');
  let preference = 'system';
  let toggle;
  let status;
  let storageError = false;

  try {
    const saved = localStorage.getItem(storageKey);
    if (saved === 'light' || saved === 'dark') preference = saved;
  } catch (error) {
    storageError = true;
    console.warn('Unable to read the saved color theme.', error);
  }

  function applyTheme() {
    stylesheet.media = preference === 'dark' ? 'screen' :
      preference === 'light' ? 'not all' : '(prefers-color-scheme: dark)';
    const activeTheme = preference === 'system' ? (systemTheme.matches ? 'dark' : 'light') : preference;
    if (toggle) {
      const dark = activeTheme === 'dark';
      toggle.setAttribute('aria-checked', String(dark));
      toggle.title = dark ? 'Switch to light mode' : 'Switch to dark mode';
      toggle.innerHTML = dark
        ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.9 13A8.5 8.5 0 0 1 11 3.1a8.5 8.5 0 1 0 9.9 9.9Z"/></svg>'
        : '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/></svg>';
    }
  }

  function setTheme(theme) {
    preference = theme;
    applyTheme();
    try {
      localStorage.setItem(storageKey, theme);
      storageError = false;
    } catch (error) {
      storageError = true;
      console.warn('Unable to save the color theme.', error);
    }
    status.textContent = storageError ? 'Theme preference could not be saved.' : '';
  }

  applyTheme();

  document.addEventListener('DOMContentLoaded', () => {
    const footer = document.querySelector('.footer-right');
    if (!footer) return;

    const control = document.createElement('div');
    control.className = 'theme-control';
    toggle = document.createElement('button');
    toggle.className = 'theme-toggle';
    toggle.type = 'button';
    toggle.setAttribute('role', 'switch');
    toggle.setAttribute('aria-label', 'Dark mode');
    toggle.addEventListener('click', () => {
      setTheme(toggle.getAttribute('aria-checked') === 'true' ? 'light' : 'dark');
    });

    status = document.createElement('span');
    status.className = 'theme-status';
    status.setAttribute('role', 'status');
    status.textContent = storageError ? 'Theme preference could not be saved.' : '';
    control.append(toggle, status);
    footer.appendChild(control);
    applyTheme();
  });

  systemTheme.addEventListener('change', () => {
    if (preference === 'system') applyTheme();
  });

  window.addEventListener('storage', event => {
    if (event.key !== storageKey && event.key !== null) return;
    preference = event.newValue === 'light' || event.newValue === 'dark' ? event.newValue : 'system';
    applyTheme();
  });
})();
