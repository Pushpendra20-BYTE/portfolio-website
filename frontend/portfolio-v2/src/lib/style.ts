import { useSyncExternalStore } from 'react'
import { flushSync } from 'react-dom'

/**
 * Site style, on top of the light/dark theme:
 * - studio:   the original look (grain, serif accents, WebGL hero)
 * - aurora:   glass cards over drifting colour, centred layout, soft floating motion
 * - terminal: monospace, hard edges and offset shadows, scanlines, typed/glitch effects
 */
export type SiteStyle = 'studio' | 'aurora' | 'terminal'

export const STYLES: { id: SiteStyle; label: string; hint: string }[] = [
  { id: 'studio', label: 'Studio', hint: 'Editorial, grain, WebGL' },
  { id: 'aurora', label: 'Aurora', hint: 'Glass, gradients, centred' },
  { id: 'terminal', label: 'Terminal', hint: 'Mono, sharp, retro CRT' },
]

const listeners = new Set<() => void>()

const read = (): SiteStyle => {
  const s = document.documentElement.dataset.style
  return s === 'aurora' || s === 'terminal' ? s : 'studio'
}

function apply(next: SiteStyle) {
  document.documentElement.dataset.style = next
  try {
    localStorage.setItem('psr-style', next)
  } catch {
    /* storage blocked: style still applies for this visit */
  }
  listeners.forEach((l) => l())
}

type ViewTransitionDoc = Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void> } }

/** Each style arrives with its own transition: a wipe for studio, a soft bloom for aurora, a CRT power-on for terminal. */
const ENTRANCES: Record<SiteStyle, { keyframes: Keyframe[]; duration: number; easing: string }> = {
  studio: {
    keyframes: [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }],
    duration: 900,
    easing: 'cubic-bezier(0.76, 0, 0.24, 1)',
  },
  aurora: {
    keyframes: [
      { opacity: 0, filter: 'blur(24px) saturate(1.6)', transform: 'scale(1.04)' },
      { opacity: 1, filter: 'blur(0) saturate(1)', transform: 'scale(1)' },
    ],
    duration: 1000,
    easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
  },
  terminal: {
    keyframes: [
      { clipPath: 'inset(50% 0 50% 0)', filter: 'brightness(3)' },
      { clipPath: 'inset(49.6% 0 49.6% 0)', filter: 'brightness(3)', offset: 0.35 },
      { clipPath: 'inset(0 0 0 0)', filter: 'brightness(1)' },
    ],
    duration: 700,
    easing: 'steps(14, end)',
  },
}

export function setStyle(next: SiteStyle) {
  if (next === read()) return
  const doc = document as ViewTransitionDoc
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (!doc.startViewTransition || reduce) {
    apply(next)
    return
  }
  const transition = doc.startViewTransition(() => flushSync(() => apply(next)))
  const { keyframes, duration, easing } = ENTRANCES[next]
  transition.ready
    .then(() => document.documentElement.animate(keyframes, { duration, easing, pseudoElement: '::view-transition-new(root)' }))
    .catch(() => {
      /* transition skipped: style is already applied */
    })
}

export function cycleStyle() {
  const i = STYLES.findIndex((s) => s.id === read())
  setStyle(STYLES[(i + 1) % STYLES.length].id)
}

export function useSiteStyle(): SiteStyle {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb)
      return () => listeners.delete(cb)
    },
    read,
    () => 'studio' as SiteStyle,
  )
}
