# vladleesi.dev

Android engineering portfolio and personal blog by Vladislav Kochetov.

## Tech stack

- Static HTML, CSS, and vanilla JavaScript.
- Swiss-style editorial design with light/dark themes, local Archivo fonts, and a local Prism bundle for code.
- GitHub Pages from `main`; Node packages static files with automatic asset versions.
- Cookieless Cloudflare Web Analytics, loaded after page load on the production host only (token in `assets/js/site.config.js`). Google Search Console is verified by DNS.

## Project structure

- `index.html` — homepage.
- `posts/` — article pages.
- `blog/` — the full writing list at `/blog/`.
- `assets/` — styles, scripts, images, and resume.
- `scripts/` — static packaging, local server, and quality/performance checks.
- `.github/workflows/` — deployment, CI checks, and Lighthouse profiles.
- `feed.xml`, `sitemap.xml`, `robots.txt` — RSS and crawler metadata.
- `llms.txt` — plain-text guide to the portfolio and blog.

## Local development

Use Node 26 LTS. Chrome is required for Lighthouse.

```bash
npm ci --ignore-scripts
npm run serve
```

Open [localhost:8000](http://localhost:8000).

## Commands

| Command | Purpose |
| --- | --- |
| `npm run build` | Package public files into `_site/` with content-derived asset URLs |
| `npm run serve:built` | Preview the packaged site |
| `npm run check` | Lint, tests, and source and packaged-site checks |
| `npm run profile` | Lighthouse mobile audit |
| `npm run profile:desktop` | Lighthouse desktop audit |
| `node --test tests/syntax.test.cjs` | Syntax highlighting tests |

## Deployment

Pushes to `main` are checked, packaged, and deployed by GitHub Actions. Cloudflare must include query strings in its cache key so new asset versions are picked up.

## License

Copyright © 2026 Vladislav Kochetov. All Rights Reserved, covering both source code and content, subject to previously granted rights; see [LICENSE](LICENSE). Third-party materials retain their own licenses and attribution requirements.
