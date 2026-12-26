import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'
import routes from './src/data/routes.json' with { type: 'json' }

const SITE = 'https://pushpendra20-byte.github.io/portfolio-website/'
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

/** Writes one HTML file per route, so every page has its own address, title and description on static hosting. */
function staticRoutes(): Plugin {
  let out = 'dist'
  return {
    name: 'static-routes',
    apply: 'build',
    configResolved(c) {
      out = resolve(c.root, c.build.outDir)
    },
    closeBundle() {
      const html = readFileSync(resolve(out, 'index.html'), 'utf8')
      for (const r of routes) {
        const page = html
          .replace(/<title>[^<]*<\/title>/, () => `<title>${esc(r.title)}</title>`)
          .replace(/(<meta (?:name="description"|property="og:description") content=")[^"]*/g, (_, a: string) => a + esc(r.description))
          .replace(/(<meta property="og:title" content=")[^"]*/, (_, a: string) => a + esc(r.title))
          .replace(/(<link rel="canonical" href="|<meta property="og:url" content=")[^"]*/g, (_, a: string) => a + SITE + r.path)
        const file = resolve(out, r.path, 'index.html')
        mkdirSync(dirname(file), { recursive: true })
        writeFileSync(file, page)
      }
      writeFileSync(resolve(out, '404.html'), html.replace('</title>', '</title>\n    <meta name="robots" content="noindex" />'))
      writeFileSync(
        resolve(out, 'sitemap.xml'),
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${routes.map((r) => `  <url><loc>${SITE}${r.path}</loc></url>`).join('\n')}\n</urlset>\n`,
      )
    },
  }
}

// BASE_PATH lets the same build run at a domain root or under a sub-folder,
// e.g. BASE_PATH=/portfolio-website/ for GitHub Pages.
export default defineConfig({
  base: process.env.BASE_PATH || '/',
  plugins: [react(), staticRoutes()],
})
