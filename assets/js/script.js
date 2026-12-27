/**
 * Portfolio — Main script
 * Progressive navigation, theme control, reading position, and back to top
 */

(function () {
  'use strict';

  // Enhance the otherwise visible mobile navigation only after controls work.
  function initMobileNav() {
    const header = document.getElementById('header');
    const toggle = document.getElementById('nav-toggle');
    if (!header || !toggle) return;
    const nav = header.querySelector('.nav');
    if (!nav) return;
    const mobile = window.matchMedia('(max-width: 760px)');

    function setOpen(isOpen) {
      header.classList.toggle('nav-open', isOpen);
      toggle.setAttribute('aria-expanded', String(isOpen));
      nav.inert = mobile.matches && !isOpen;
    }

    toggle.addEventListener('click', function () {
      setOpen(!header.classList.contains('nav-open'));
    });
    nav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () { setOpen(false); });
    });
    header.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && header.classList.contains('nav-open')) {
        setOpen(false);
        toggle.focus();
      }
    });
    header.addEventListener('focusout', function (event) {
      if (!header.contains(event.relatedTarget)) setOpen(false);
    });
    document.addEventListener('click', function (event) {
      if (!header.contains(event.target)) setOpen(false);
    });
    mobile.addEventListener('change', function () { setOpen(false); });
    toggle.hidden = false;
    header.classList.add('js-navigation');
    setOpen(false);
  }

  // Marks the section on screen in the homepage navigation.
  function initSectionNav() {
    const links = Array.from(document.querySelectorAll('.nav a[href^="#"]'));
    if (!links.length || !window.IntersectionObserver) return;
    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        const link = links.find(function (item) { return item.hash === '#' + entry.target.id; });
        if (entry.isIntersecting) {
          links.forEach(function (item) { item.removeAttribute('aria-current'); });
          link.setAttribute('aria-current', 'location');
        } else {
          link.removeAttribute('aria-current');
        }
      });
    }, { rootMargin: '-25% 0px -65% 0px' });
    links.forEach(function (link) {
      const section = document.querySelector(link.hash);
      if (section) observer.observe(section);
    });
  }

  // ——— Footer year ———
  function initFooterYear() {
    const yearEl = document.getElementById('year');
    if (yearEl) yearEl.textContent = new Date().getFullYear();
  }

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

      document.querySelectorAll('a.post-card-link, a.featured-card').forEach(function (link) {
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
    link.href = home.href;
    if (home.pathname.startsWith('/blog/')) link.textContent = 'Back to all writing';
    link.addEventListener('click', function (event) {
      if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      save(pendingKey, saved);
    });
  }

  // ——— Theme toggle (light/dark) ———
  const THEME_KEY = 'portfolio-theme';

  function getPreferredTheme() {
    var stored = null;
    try { stored = localStorage.getItem(THEME_KEY); } catch (_) { /* private browsing */ }
    if (stored === 'light' || stored === 'dark') return stored;
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) return 'dark';
    return 'light';
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme === 'dark' ? 'dark' : 'light');
    document.documentElement.style.backgroundColor = '';
  }

  function syncThemeToggleState(btn, theme) {
    if (!btn) return;
    const isDark = theme === 'dark';
    btn.textContent = isDark ? 'Light' : 'Dark';
    btn.setAttribute('aria-label', isDark ? 'Switch to light theme' : 'Switch to dark theme');
    btn.setAttribute('title', isDark ? 'Switch to light theme' : 'Switch to dark theme');
  }

  function initTheme() {
    const initialTheme = getPreferredTheme();
    applyTheme(initialTheme);
    const btn = document.getElementById('theme-toggle');
    if (window.matchMedia) {
      window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function () {
        const theme = getPreferredTheme();
        applyTheme(theme);
        syncThemeToggleState(btn, theme);
      });
    }
    if (!btn) return;
    syncThemeToggleState(btn, initialTheme);
    btn.addEventListener('click', function () {
      const current = document.documentElement.getAttribute('data-theme');
      const next = current === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      syncThemeToggleState(btn, next);
      try { localStorage.setItem(THEME_KEY, next); } catch (_) { /* private browsing */ }
    });
    btn.hidden = false;
  }

  // Apply theme immediately to avoid flash (before DOMContentLoaded)
  (function applyThemeSync() {
    var stored = null;
    try { stored = localStorage.getItem(THEME_KEY); } catch (_) { /* private browsing */ }
    const theme = stored === 'dark' || stored === 'light' ? stored : (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    document.documentElement.setAttribute('data-theme', theme === 'dark' ? 'dark' : 'light');
  })();

  // ——— Init ———
  function init() {
    initTheme();
    initSectionNav();
    initMobileNav();
    initFooterYear();
    initBackToTop();
    initReadingReturn();
  }

  // ——— Back to top button ———
  function initBackToTop() {
    const btn = document.getElementById('back-to-top');
    if (!btn) return;
    const threshold = 200;

    function update() {
      const visible = window.scrollY > threshold;
      btn.classList.toggle('visible', visible);
      btn.tabIndex = visible ? 0 : -1;
      btn.setAttribute('aria-hidden', String(!visible));
    }

    let queued = false;
    window.addEventListener('scroll', function () {
      if (queued) return;
      queued = true;
      requestAnimationFrame(function () { queued = false; update(); });
    }, { passive: true });

    btn.addEventListener('click', function () {
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'instant' : 'smooth' });
      const logo = document.querySelector('.logo');
      if (logo) logo.focus({ preventScroll: true });
    });

    update();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
