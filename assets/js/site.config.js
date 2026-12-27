// Central site configuration (single source of truth)
// Used by layout.js to render the menu and footer consistently across all pages.
window.SITE = {
  brand: 'vladleesi',
  name: 'Vladislav Kochetov',
  about: 'Outside engineering, I play video games and drums, and spend time with my family and our Golden Retriever.',
  resume: '/assets/resume/Vladislav_Kochetov_Android_Engineer_Resume.pdf',
  rss: '/feed.xml',
  socials: {
    github: 'https://github.com/vladleesi',
    linkedin: 'https://www.linkedin.com/in/vladkochetov',
  },
  // Cookieless Cloudflare Web Analytics; the public site token comes from its dashboard.
  // The beacon loads only on this host, so local previews and Lighthouse runs are not counted.
  analytics: {
    host: 'vladleesi.dev',
    cloudflareToken: '68c76bef84044b2191b0c2dafbf26367',
  },
};
