// Select the theme and its icons before the browser renders the page.
(function () {
  'use strict';

  const root = document.documentElement;
  const scriptUrl = new URL(document.currentScript.src);
  const assets = new URL('../', scriptUrl);
  const version = scriptUrl.searchParams.get('v');
  function iconUrl(name) {
    const url = new URL(name, assets);
    if (version) url.searchParams.set('v', version);
    return url.href;
  }
  let stored = null;
  try { stored = localStorage.getItem('portfolio-theme'); } catch (_) { /* private browsing */ }
  const dark = stored === 'dark' || (stored !== 'light' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
  root.setAttribute('data-theme', dark ? 'dark' : 'light');
  root.style.backgroundColor = dark ? '#141218' : '#fef7ff';

  // Lets the static header fallback reserve the layout of the enhanced header, so nothing moves when scripts run.
  root.classList.add('js');

  // Restore the reading position instantly on reload/Back; smooth scrolling applies once the page is ready.
  root.classList.add('restoring');
  function settle() {
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { root.classList.remove('restoring', 'scrolled-start'); });
    });
  }
  // A reload, Back, or an article's back link restores a scrolled page, so start with the compact header it will have.
  try {
    const navigation = performance.getEntriesByType('navigation')[0];
    const pending = JSON.parse(sessionStorage.getItem('portfolio-pending-return'));
    const returning = pending && pending.home === location.href && pending.position && pending.position.y > 60;
    // The back link opens a fresh page: keep it unpainted until script.js scrolls to the saved position.
    if (returning) {
      root.classList.add('returning');
      setTimeout(function () { root.classList.remove('returning'); }, 1500);
    }
    if (returning || (navigation && navigation.type !== 'navigate' && sessionStorage.getItem('portfolio-scrolled:' + location.pathname) === '1')) root.classList.add('scrolled-start');
  } catch (_) { /* optional enhancement */ }
  if (document.readyState === 'complete') settle();
  else window.addEventListener('load', settle, { once: true });

  const icons = [
    { rel: 'apple-touch-icon', sizes: '180x180', light: 'apple-touch-icon.png', dark: 'apple-touch-icon-dark.png' },
    { rel: 'icon', type: 'image/x-icon', light: 'favicon.ico', dark: 'favicon-dark.ico' },
    { rel: 'icon', type: 'image/png', sizes: '16x16', light: 'favicon-16x16.png', dark: 'favicon-16x16-dark.png' },
    { rel: 'icon', type: 'image/png', sizes: '32x32', light: 'favicon-32x32.png', dark: 'favicon-32x32-dark.png' },
    { rel: 'icon', type: 'image/svg+xml', sizes: 'any', light: 'favicon-light.svg', dark: 'favicon-dark.svg' }
  ];

  window.syncThemeIcons = function () {
    const theme = root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
    document.querySelectorAll('link[data-light-href][data-dark-href]').forEach(function (icon) {
      const href = icon.getAttribute(`data-${theme}-href`);
      if (icon.href === href) return;
      // Reinsert changed links so browsers reconsider their cached favicon.
      icon.remove();
      icon.href = href;
      document.head.appendChild(icon);
    });
  };

  icons.forEach(function (definition) {
    const icon = document.createElement('link');
    icon.rel = definition.rel;
    if (definition.type) icon.type = definition.type;
    if (definition.sizes) icon.sizes = definition.sizes;
    icon.setAttribute('data-light-href', iconUrl(definition.light));
    icon.setAttribute('data-dark-href', iconUrl(definition.dark));
    icon.href = icon.getAttribute(dark ? 'data-dark-href' : 'data-light-href');
    document.head.appendChild(icon);
  });
})();
