/* Optional, per-tool theme preference. Run before first paint on both pages. */
(() => {
  'use strict';
  const root = document.documentElement;
  const slug = root.dataset.toolSlug;
  const key = slug ? 'buildiful.' + slug + '.theme' : null;
  const initial = root.dataset.themeDefault;
  const systemDark = () => typeof matchMedia === 'function' && matchMedia('(prefers-color-scheme: dark)').matches;
  let theme = initial === 'dark' || (initial === 'system' && systemDark()) ? 'dark' : 'light';
  try {
    const saved = key && localStorage.getItem(key);
    if (saved === 'light' || saved === 'dark') theme = saved;
  } catch {}
  root.dataset.theme = theme;

  const icons = {
    light: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M20 15A8.8 8.8 0 0 1 9 4 9 9 0 1 0 20 15Z"/></svg>',
    dark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/></svg>'
  };
  function init() {
    const toggle = document.getElementById('themeToggle');
    if (!toggle) return;
    function update() {
      const label = theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';
      toggle.innerHTML = icons[theme];
      toggle.setAttribute('aria-label', label);
      toggle.title = label;
    }
    update();
    toggle.hidden = false;
    toggle.addEventListener('click', () => {
      theme = theme === 'dark' ? 'light' : 'dark';
      root.dataset.theme = theme;
      try { if (key) localStorage.setItem(key, theme); } catch {}
      update();
      document.dispatchEvent(new CustomEvent('themechange', {detail: {theme}}));
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, {once: true});
  else init();
})();
