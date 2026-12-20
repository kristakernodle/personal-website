# kristakernodle.com

Static multi-page site built with Vite and Tailwind CSS 4.

```bash
npm install
npm run dev      # local dev server
npm run build    # output in dist/
```

- Shared header and footer live in `partials/` and are inlined by a small plugin in `vite.config.js`.
- Static files (PDF resume, `CNAME`, `robots.txt`, `sitemap.xml`) live in `public/`.
- No CI is used. Host with any static host that builds for you (Cloudflare Pages, Netlify, Vercel):
  - Build command: `npm run build`
  - Output directory: `dist`
  - Node version: 22 (see `.nvmrc`)
  - Then add `kristakernodle.com` as the custom domain and point DNS at the host.

## Writing page

`writing.html` lists posts from the Substack RSS feed (`drkristak.substack.com/feed`). The feed is read at **build time** by the `substackPosts` plugin in `vite.config.js`, so new posts appear after the next build. To automate that, create a deploy hook on your host (Cloudflare Pages, Netlify or Vercel) and call it daily from a free scheduler such as cron-job.org. If the feed can't be reached the build still succeeds and the page links to Substack instead.
