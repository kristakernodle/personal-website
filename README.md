# kristakernodle.com

Static multi-page site built with Vite and Tailwind CSS 4.

```bash
npm install
npm run dev      # local dev server
npm run build    # output in dist/
```

- Shared header and footer live in `partials/` and are inlined by a small plugin in `vite.config.js`.
- Static files (PDF resume, `CNAME`, `robots.txt`, `sitemap.xml`) live in `public/`.
- Deploys to GitHub Pages from `main` via `.github/workflows/deploy.yml`. DNS for `kristakernodle.com` must point at GitHub Pages.
