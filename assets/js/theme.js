// Select the theme and its icons before the browser renders the page.
(function () {
  'use strict';

  const root = document.documentElement;
  const systemDark = window.matchMedia('(prefers-color-scheme: dark)');
  const scriptUrl = new URL(document.currentScript.src);
  const assets = new URL('../', scriptUrl);
  const version = scriptUrl.searchParams.get('v');
  function iconUrl(name) {
    const url = new URL(name, assets);
    if (version) url.searchParams.set('v', version);
    return url.href;
  }

  // Restore the reading position instantly on reload/Back; smooth scrolling applies once the page is ready.
  root.classList.add('restoring');
  function settle() {
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { root.classList.remove('restoring'); });
    });
  }
  // An article's back link opens a fresh page: keep it unpainted until script.js scrolls to the saved position.
  try {
    const pending = JSON.parse(sessionStorage.getItem('portfolio-pending-return'));
    if (pending && pending.home === location.href && pending.position && pending.position.y > 0) {
      root.classList.add('returning');
      setTimeout(function () { root.classList.remove('returning'); }, 1500);
    }
  } catch (_) { /* optional enhancement */ }
  if (document.readyState === 'complete') settle();
  else window.addEventListener('load', settle, { once: true });

  const icons = [
    { rel: 'apple-touch-icon', sizes: '180x180', light: 'apple-touch-icon.png', dark: 'apple-touch-icon-dark.png' },
    { rel: 'icon', type: 'image/x-icon', light: 'favicon.ico', dark: 'favicon-dark.ico' },
    { rel: 'icon', type: 'image/png', sizes: '16x16', light: 'favicon-16x16.png', dark: 'favicon-16x16-dark.png' },
    { rel: 'icon', type: 'image/png', sizes: '32x32', light: 'favicon-32x32.png', dark: 'favicon-32x32-dark.png' },
    { rel: 'icon', type: 'image/svg+xml', sizes: 'any', light: 'favicon-light.svg', dark: 'favicon-dark.svg' }
  ].map(function (definition) {
    const icon = document.createElement('link');
    icon.rel = definition.rel;
    if (definition.type) icon.type = definition.type;
    if (definition.sizes) icon.sizes = definition.sizes;
    return { icon, light: iconUrl(definition.light), dark: iconUrl(definition.dark) };
  });

  // The site follows the system setting, including while a page is open.
  function applyTheme() {
    const theme = systemDark.matches ? 'dark' : 'light';
    root.setAttribute('data-theme', theme);
    icons.forEach(function (entry) {
      if (entry.icon.href === entry[theme]) return;
      // Reinsert changed links so browsers reconsider their cached favicon.
      entry.icon.remove();
      entry.icon.href = entry[theme];
      document.head.appendChild(entry.icon);
    });
  }
  applyTheme();
  systemDark.addEventListener('change', applyTheme);
})();
