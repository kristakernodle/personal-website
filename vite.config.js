import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

// Replaces <!--include:name key=value-->  with partials/name.html,
// substituting {{key}} placeholders. Keeps nav/footer in one place.
function htmlPartials() {
  return {
    name: 'html-partials',
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        return html.replace(/<!--include:(\w+)([^>]*?)-->/g, (_, name, args) => {
          const vars = Object.fromEntries(
            [...args.matchAll(/(\w+)=(\S+)/g)].map((m) => [m[1], m[2]]),
          )
          const partial = readFileSync(resolve('partials', `${name}.html`), 'utf8')
          return partial.replace(/\{\{(\w+)\}\}/g, (_m, k) => vars[k] ?? '')
        })
      },
    },
  }
}

export default defineConfig({
  plugins: [tailwindcss(), htmlPartials()],
  build: {
    rollupOptions: {
      input: {
        main: resolve('index.html'),
        resume: resolve('resume.html'),
        projects: resolve('projects.html'),
        notFound: resolve('404.html'),
      },
    },
  },
})
