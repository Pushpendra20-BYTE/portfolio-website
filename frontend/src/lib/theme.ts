import { useCallback, useSyncExternalStore } from 'react'
import { flushSync } from 'react-dom'

export type Theme = 'dark' | 'light'

const listeners = new Set<() => void>()

const read = (): Theme => (document.documentElement.dataset.theme === 'light' ? 'light' : 'dark')

export function setTheme(next: Theme) {
  document.documentElement.dataset.theme = next
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', next === 'light' ? '#f2efe8' : '#08080a')
  try {
    localStorage.setItem('psr-theme', next)
  } catch {
    /* storage blocked: theme still applies for this visit */
  }
  listeners.forEach((l) => l())
}

type ViewTransitionDoc = Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void> } }

/**
 * Switch theme with the new colours spreading as a circle from (x, y).
 * Falls back to an instant switch where View Transitions or motion aren't available.
 */
export function toggleTheme(x?: number, y?: number) {
  const next: Theme = read() === 'dark' ? 'light' : 'dark'
  const doc = document as ViewTransitionDoc
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (!doc.startViewTransition || reduce) {
    setTheme(next)
    return
  }
  const cx = x ?? window.innerWidth - 60
  const cy = y ?? 40
  const radius = Math.hypot(Math.max(cx, window.innerWidth - cx), Math.max(cy, window.innerHeight - cy))
  const transition = doc.startViewTransition(() => flushSync(() => setTheme(next)))
  transition.ready
    .then(() => {
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${cx}px ${cy}px)`, `circle(${radius}px at ${cx}px ${cy}px)`] },
        { duration: 900, easing: 'cubic-bezier(0.76, 0, 0.24, 1)', pseudoElement: '::view-transition-new(root)' },
      )
    })
    .catch(() => {
      /* transition skipped: theme is already applied */
    })
}

export function useTheme() {
  const theme = useSyncExternalStore(
    (cb) => {
      listeners.add(cb)
      return () => listeners.delete(cb)
    },
    read,
    () => 'dark' as Theme,
  )
  const toggle = useCallback((e?: { clientX: number; clientY: number }) => toggleTheme(e?.clientX, e?.clientY), [])
  return { theme, toggle }
}
