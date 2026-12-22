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

const FEED = 'https://drkristak.substack.com/feed'
let feedCache

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const unwrap = (s = '') => s.replace(/^<!\[CDATA\[|\]\]>$/g, '').trim()
const field = (xml, tag) => unwrap((xml.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`)) || [])[1])

// Substack serves cover images through its CDN; ask it for an 800px-wide copy.
function sizeImage(url) {
  if (!url || !url.startsWith('https://substackcdn.com/image/fetch/')) return ''
  const sized = /w_\d+/.test(url) ? url.replace(/w_\d+/, 'w_800') : url.replace(/^(https:\/\/substackcdn\.com\/image\/fetch\/\$s_![^,]*!,)/, '$1w_800,c_limit,')
  return sized.replace(/c_limit,c_limit/, 'c_limit')
}

const cover = (p, cls) => (p.image ? `<img class="${cls}" src="${esc(p.image)}" alt="" loading="lazy" />` : '')

// Reads the Substack RSS feed at build time. Never fails the build: if the
// feed is unreachable the page falls back to a link to Substack.
async function loadPosts() {
  if (feedCache) return feedCache
  try {
    const res = await fetch(`${FEED}?t=${Date.now()}`, { headers: { 'user-agent': 'Mozilla/5.0 (site build)' }, signal: AbortSignal.timeout(15000) })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const xml = await res.text()
    feedCache = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map(([, item]) => ({
      title: field(item, 'title'),
      link: field(item, 'link'),
      date: new Date(field(item, 'pubDate')),
      summary: field(item, 'description'),
      image: sizeImage((item.match(/<enclosure[^>]*url="([^"]+)"/) || [])[1]),
    }))
  } catch (err) {
    console.warn(`[substack] could not read feed (${err.message}); rendering fallback`)
    feedCache = []
  }
  return feedCache
}

function substackPosts() {
  return {
    name: 'substack-posts',
    transformIndexHtml: {
      order: 'pre',
      async handler(html) {
        if (!html.includes('<!--substack-')) return html
        const posts = await loadPosts()
        const fmt = new Intl.DateTimeFormat('en-US', { dateStyle: 'long', timeZone: 'UTC' })
        const out = posts.length
          ? posts.map((p) => `<article class="card">${cover(p, 'mx-auto mb-4 aspect-[16/9] w-full max-w-[30rem] rounded object-cover')}<p class="text-sm font-semibold text-ink"><time datetime="${p.date.toISOString()}">${fmt.format(p.date)}</time></p><h2 class="mt-1 text-2xl text-blue"><a class="hover:underline" href="${esc(p.link)}" target="_blank" rel="noopener">${esc(p.title)}<span class="sr-only"> (opens in a new tab)</span></a></h2>${p.summary ? `<p class="mt-2">${esc(p.summary)}</p>` : ''}<a class="link mt-auto pt-4" href="${esc(p.link)}" target="_blank" rel="noopener">Read on Substack<span class="sr-only">: ${esc(p.title)}</span></a></article>`).join('\n')
          : '<p class="card">Posts are on Substack. Use the button above to read them.</p>'
        const [p] = posts
        const latest = p
          ? `<a class="card no-underline hover:border-blue" href="${esc(p.link)}" target="_blank" rel="noopener">${cover(p, 'mb-4 aspect-[16/9] w-full rounded object-cover')}<p class="text-sm font-semibold">Latest essay &middot; <time datetime="${p.date.toISOString()}">${fmt.format(p.date)}</time></p><h3 class="mt-1 text-xl text-blue">${esc(p.title)}<span class="sr-only"> (opens in a new tab)</span></h3>${p.summary ? `<p class="mt-2">${esc(p.summary)}</p>` : ''}<span class="mt-auto pt-4 font-semibold text-blue-dark">Read on Substack &rarr;</span></a>`
          : '<a class="card no-underline hover:border-blue" href="/essays.html"><p class="text-sm font-semibold">Essays</p><h3 class="mt-1 text-xl text-blue">Read my essays</h3><span class="mt-auto pt-4 font-semibold text-blue-dark">See all essays &rarr;</span></a>'
        return html.replace('<!--substack-posts-->', out).replace('<!--substack-latest-->', latest)
      },
    },
  }
}

export default defineConfig({
  plugins: [tailwindcss(), htmlPartials(), substackPosts()],
  build: {
    rollupOptions: {
      input: {
        main: resolve('index.html'),
        resume: resolve('resume.html'),
        projects: resolve('projects.html'),
        essays: resolve('essays.html'),
        notFound: resolve('404.html'),
      },
    },
  },
})
