import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import react from '@vitejs/plugin-react'
import { build, defineConfig, type Plugin } from 'vite'
import routes from './src/data/routes.json' with { type: 'json' }

const SITE = 'https://pushpendra20-byte.github.io/portfolio-website/'
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

/**
 * Writes one HTML file per route, with its own title, description and full text. Search engines, link previews and
 * AI crawlers can read every page without running JavaScript, and visitors see it before the scripts arrive.
 */
function staticRoutes(): Plugin {
  let out = 'dist'
  let root = '.'
  let base = '/'
  return {
    name: 'static-routes',
    apply: 'build',
    configResolved(c) {
      root = c.root
      base = c.base
      out = resolve(c.root, c.build.outDir)
    },
    async closeBundle() {
      const html = readFileSync(resolve(out, 'index.html'), 'utf8')
      const server = resolve(root, 'node_modules/.prerender')
      await build({
        root,
        base,
        configFile: false,
        publicDir: false,
        logLevel: 'warn',
        plugins: [react()],
        build: { ssr: 'src/entry-server.tsx', outDir: server, emptyOutDir: true },
      })
      const { render } = (await import(pathToFileURL(resolve(server, 'entry-server.js')).href + `?t=${Date.now()}`)) as { render: (route: string) => string }
      const fill = (page: string, route: string, mark = route) => page.replace('<div id="root"></div>', () => `<div id="root" data-route="${mark}">${render(route)}</div>`)
      for (const r of routes) {
        const page = html
          .replace(/<title>[^<]*<\/title>/, () => `<title>${esc(r.title)}</title>`)
          .replace(/(<meta (?:name="description"|property="og:description") content=")[^"]*/g, (_, a: string) => a + esc(r.description))
          .replace(/(<meta property="og:title" content=")[^"]*/, (_, a: string) => a + esc(r.title))
          .replace(/(<link rel="canonical" href="|<meta property="og:url" content=")[^"]*/g, (_, a: string) => a + SITE + r.path)
        const file = resolve(out, r.path, 'index.html')
        mkdirSync(dirname(file), { recursive: true })
        writeFileSync(file, fill(page, r.path.replace(/\/$/, '')))
      }
      writeFileSync(resolve(out, '404.html'), fill(html, 'not-found', '404').replace('</title>', '</title>\n    <meta name="robots" content="noindex" />'))
      writeFileSync(
        resolve(out, 'sitemap.xml'),
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[...routes.map((r) => r.path), 'portfolio/'].map((path) => `  <url><loc>${SITE}${path}</loc></url>`).join('\n')}\n</urlset>\n`,
      )
    },
  }
}

/** While developing, open the ready-made portfolio at /portfolio/ just as static hosting does */
const portfolioInDev: Plugin = {
  name: 'portfolio-in-dev',
  configureServer(server) {
    server.middlewares.use((req, _, next) => {
      req.url = req.url?.replace(/\/portfolio\/(?=$|\?)/, '/portfolio/index.html')
      next()
    })
  },
}

// The address the site lives under. The ready-made portfolio in public/ is built for this one, so keep it unless that is rebuilt too.
export default defineConfig({
  base: process.env.BASE_PATH || '/portfolio-website/',
  plugins: [react(), staticRoutes(), portfolioInDev],
})
