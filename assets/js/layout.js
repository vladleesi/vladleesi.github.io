// Renders the shared menu and footer into placeholders:
//   <nav id="site-menu"></nav>
//   <footer id="site-footer"></footer>
// Each page also carries the same markup as a static fallback.

(function () {
  'use strict';

  const site = window.SITE;
  if (!site) return;

  const path = window.location.pathname.toLowerCase();
  const isHome = path === '/' || path === '/index.html';
  const isArticle = path.startsWith('/posts/');
  const isWriting = isArticle || path.startsWith('/blog/');
  const home = isHome ? '' : '/';

  // On the homepage Writing scrolls to its section; elsewhere it opens the full list.
  const menuHtml = `${isArticle ? '\n    <a class="article-back" href="../blog/">All articles</a>' : ''}
    <a class="home" href="${isHome ? '#top' : '/'}" rel="home">${site.brand}</a>
    <a href="${home}#work">Work</a>
    <a href="${home}#projects">Projects</a>
    <a href="${isHome ? '#posts' : '/blog/'}"${isWriting ? ' aria-current="page"' : ''}>Writing</a>
    <a href="${home}#career">Career</a>
    <a href="${site.resume}" target="_blank" rel="noopener noreferrer">Resume</a>
    <button class="theme" type="button"><span class="to-dark">Dark theme</span><span class="to-light">Light theme</span></button>
  `;

  const footerHtml = `
    <p>${site.about} © ${site.name}</p>
    <nav class="links" aria-label="Footer">
      <a href="/blog/">Blog</a>
      <a href="${site.rss}">RSS</a>
      <a href="${site.socials.github}">GitHub</a>
      <a href="${site.socials.linkedin}">LinkedIn</a>
    </nav>
  `;

  function render() {
    const menu = document.getElementById('site-menu');
    const footer = document.getElementById('site-footer');
    if (menu) menu.innerHTML = menuHtml;
    if (footer) footer.innerHTML = footerHtml;
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', render);
  } else {
    render();
  }

  // Load the analytics beacon after the page so it never competes with page resources.
  function loadAnalytics() {
    const analytics = site.analytics;
    if (!analytics || !analytics.cloudflareToken || window.location.hostname !== analytics.host) return;
    const beacon = document.createElement('script');
    beacon.src = 'https://static.cloudflareinsights.com/beacon.min.js';
    beacon.defer = true;
    beacon.setAttribute('data-cf-beacon', JSON.stringify({ token: analytics.cloudflareToken }));
    document.body.appendChild(beacon);
  }

  if (document.readyState === 'complete') {
    loadAnalytics();
  } else {
    window.addEventListener('load', loadAnalytics, { once: true });
  }
})();
