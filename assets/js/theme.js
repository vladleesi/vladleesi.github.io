// Select the theme before the browser renders the page.
(function () {
  'use strict';

  const root = document.documentElement;
  let stored = null;
  try { stored = localStorage.getItem('portfolio-theme'); } catch (_) { /* private browsing */ }
  const dark = stored === 'dark' || (stored !== 'light' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
  root.setAttribute('data-theme', dark ? 'dark' : 'light');
  root.style.backgroundColor = dark ? '#080808' : '#edebe5';

  // Lets the static header fallback reserve the layout of the enhanced header, so nothing moves when scripts run.
  root.classList.add('js');

  // Restore the reading position instantly on reload/Back; smooth scrolling and the entrance apply to a new visit.
  root.classList.add('restoring');
  function settle() {
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { root.classList.remove('restoring'); });
    });
  }
  try {
    const navigation = performance.getEntriesByType('navigation')[0];
    if (!navigation || navigation.type === 'navigate') root.classList.add('entering');
    const pending = JSON.parse(sessionStorage.getItem('portfolio-pending-return'));
    // The back link opens a fresh page: keep it unpainted until script.js scrolls to the saved position.
    if (pending && pending.home === location.href && pending.position && pending.position.y > 60) {
      root.classList.remove('entering');
      root.classList.add('returning');
      setTimeout(function () { root.classList.remove('returning'); }, 1500);
    }
  } catch (_) { /* optional enhancement */ }
  if (document.readyState === 'complete') settle();
  else window.addEventListener('load', settle, { once: true });
})();
