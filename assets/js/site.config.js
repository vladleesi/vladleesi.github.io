// Central site configuration (single source of truth)
// Used by layout.js to render header + footer consistently across all pages.
window.SITE = {
  name: '@vladleesi',
  title: 'Vladislav Kochetov | Senior Android Engineer',
  resume: '/assets/resume/Vladislav_Kochetov_Android_Engineer_Resume.pdf',
  nav: {
    aboutLabel: 'About',
  },
  socials: {
    email: 'hello@vladleesi.dev',
    github: 'https://github.com/vladleesi',
    linkedin: 'https://www.linkedin.com/in/vladkochetov',
    devto: 'https://dev.to/vladleesi',
    medium: 'https://medium.com/@vladleesi',
    twitter: 'https://twitter.com/vladleesi',
    bluesky: 'https://bsky.app/profile/vladleesi.dev',
  },
  rss: {
    // Always resolve RSS from the host root, e.g. https://vladleesi.dev/feed.xml
    href: '/feed.xml',
    label: 'Subscribe via RSS',
  },
  // Cookieless Cloudflare Web Analytics; the public site token comes from its dashboard.
  // The beacon loads only on this host, so local previews and Lighthouse runs are not counted.
  analytics: {
    host: 'vladleesi.dev',
    cloudflareToken: '68c76bef84044b2191b0c2dafbf26367',
  },
};

