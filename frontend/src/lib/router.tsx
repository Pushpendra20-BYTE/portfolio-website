import { useSyncExternalStore, type AnchorHTMLAttributes, type MouseEvent } from 'react'
import { flushSync } from 'react-dom'
import { reducedMotion } from './actions'

/** A small router: real URLs (each one is also a real HTML file in the build) and no page reloads. */
const BASE = import.meta.env.BASE_URL
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())

/** The current route without the base or slashes at the ends: '', 'freelance', 'work/hrms' */
let serverRoute = ''
export const setServerRoute = (route: string) => {
  serverRoute = route
}
const onServer = typeof window === 'undefined'
const read = () => {
  if (onServer) return serverRoute
  const p = window.location.pathname
  return (p.startsWith(BASE) ? p.slice(BASE.length) : p).replace(/index\.html$/, '').replace(/^\/+|\/+$/g, '')
}

// Old one-page links (/#projects) now live on the portfolio page
if (!onServer && read() === '' && ['#about', '#work', '#experience', '#projects', '#skills', '#now'].includes(window.location.hash)) {
  window.location.replace(`${BASE}portfolio/${window.location.hash}`)
}

if (!onServer) window.addEventListener('popstate', emit)

export const currentRoute = read

export const href = (to: string) => BASE + to.replace(/^\//, '')

function settle(hash: string) {
  const target = hash ? document.getElementById(hash) : null
  if (target) target.scrollIntoView()
  else window.scrollTo(0, 0)
}

type ViewTransitionDoc = Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void> } }

/** The portfolio is a site of its own (public/portfolio), so going there loads a new page */
const isPortfolio = (to: string) => /^portfolio\b/.test(to)

/** `to` is relative to the site: 'freelance/', 'freelance/#plan', '' for home, '/#solar' for a place on it, '#contact' for this page */
export function go(to: string) {
  if (isPortfolio(to)) return window.location.assign(href(to))
  const [path, hash = ''] = to.split('#')
  const samePage = to.startsWith('#') || path.replace(/^\/|\/$/g, '') === read()
  if (samePage) {
    if (hash) history.replaceState(null, '', `#${hash}`)
    const target = hash ? document.getElementById(hash) : null
    const behavior = reducedMotion() ? 'auto' : 'smooth'
    if (target) target.scrollIntoView({ behavior })
    else window.scrollTo({ top: 0, behavior })
    return
  }
  const change = () => {
    history.pushState(null, '', href(to))
    flushSync(emit)
    settle(hash)
    document.getElementById('main')?.focus({ preventScroll: true })
  }
  const doc = document as ViewTransitionDoc
  if (!doc.startViewTransition || reducedMotion()) return change()
  doc
    .startViewTransition(change)
    .ready.then(() => {
      const root = document.documentElement
      root.animate({ opacity: [1, 0] }, { duration: 180, fill: 'forwards', pseudoElement: '::view-transition-old(root)' })
      root.animate(
        { opacity: [0, 1], transform: ['translateY(24px)', 'none'] },
        { duration: 420, delay: 80, fill: 'backwards', easing: 'cubic-bezier(.2,.8,.2,1)', pseudoElement: '::view-transition-new(root)' },
      )
    })
    .catch(() => {
      /* transition skipped: the page has already changed */
    })
}

export const useRoute = () =>
  useSyncExternalStore((cb) => {
    listeners.add(cb)
    return () => listeners.delete(cb)
  }, read, read)

export function Link({ to, onClick, ...rest }: { to: string } & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'>) {
  return (
    <a
      {...rest}
      href={to.startsWith('#') ? to : href(to)}
      onClick={(e: MouseEvent<HTMLAnchorElement>) => {
        onClick?.(e)
        if (isPortfolio(to) || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
        e.preventDefault()
        go(to)
      }}
    />
  )
}
