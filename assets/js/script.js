/**
 * Reading position: the homepage and the blog reopen where the reader left them.
 */

(function () {
  'use strict';

  // Preserve the reading position of the homepage and the blog for browser Back and the article's back link.
  function initReadingReturn() {
    const listPaths = ['/', '/index.html', '/blog/', '/blog/index.html'];
    const isList = listPaths.includes(window.location.pathname);
    const returnKey = 'portfolio-article-return';
    const pendingKey = 'portfolio-pending-return';

    function readSaved(key) {
      try { return JSON.parse(sessionStorage.getItem(key)); } catch (_) { return null; }
    }

    function save(key, value) {
      try { sessionStorage.setItem(key, JSON.stringify(value)); } catch (_) { /* native Back still works */ }
    }

    function snapshot() {
      return { y: window.scrollY };
    }

    // Scroll at once, before the restored page is painted at the top; the metric-matched fallback font keeps
    // the layout stable, so a correction after the web font loads applies only if the user has not moved since.
    function restore(position) {
      if (!position || !Number.isFinite(position.y) || position.y <= 0) return;
      window.scrollTo({ top: position.y, behavior: 'instant' });
      let moved = false;
      function markMoved() { moved = true; }
      ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(function (type) {
        window.addEventListener(type, markMoved, { once: true, passive: true });
      });
      if (document.fonts) {
        document.fonts.ready.then(function () {
          if (!moved && Math.abs(window.scrollY - position.y) > 1) window.scrollTo({ top: position.y, behavior: 'instant' });
        });
      }
    }

    if (isList) {
      function savePosition() {
        const position = snapshot();
        try { history.replaceState(Object.assign({}, history.state, { portfolioReading: position }), ''); } catch (_) { /* optional enhancement */ }
        return position;
      }

      document.querySelectorAll('.post-card a, a.featured-card, .band a[href^="posts/"]').forEach(function (link) {
        link.addEventListener('click', function (event) {
          if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
          save(returnKey, { article: new URL(link.href).pathname, home: window.location.href, position: savePosition() });
        });
      });
      window.addEventListener('pagehide', savePosition);

      function restorePending() {
        const pending = readSaved(pendingKey);
        if (!pending || pending.home !== window.location.href) return false;
        try { sessionStorage.removeItem(pendingKey); } catch (_) { /* storage unavailable */ }
        restore(pending.position);
        // theme.js hid the page so it is never painted at the top first.
        document.documentElement.classList.remove('returning');
        return true;
      }

      // A page kept in the back/forward cache keeps its own position; only the article's back link needs one.
      window.addEventListener('pageshow', function (event) {
        if (event.persisted) restorePending();
      });

      // Freshly loaded pages: the article's back link, browser Back without the cache, or a reload.
      if (restorePending()) return;
      const navigation = performance.getEntriesByType('navigation')[0];
      if (navigation && (navigation.type === 'back_forward' || navigation.type === 'reload')) {
        restore(history.state && history.state.portfolioReading);
      }
      return;
    }

    const link = document.querySelector('.article-back');
    const saved = readSaved(returnKey);
    if (!link || !saved || saved.article !== window.location.pathname) return;
    let home;
    try { home = new URL(saved.home); } catch (_) { return; }
    if (home.origin !== window.location.origin || !listPaths.includes(home.pathname)) return;
    const links = [link];
    if (home.pathname.startsWith('/blog/')) links.push(...document.querySelectorAll('.article-end a[href="../blog/"]'));
    else link.textContent = 'Back to home';
    links.forEach(function (item) {
      item.href = home.href;
      item.addEventListener('click', function (event) {
        if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        save(pendingKey, saved);
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initReadingReturn);
  } else {
    initReadingReturn();
  }
})();
