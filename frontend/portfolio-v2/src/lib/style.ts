import { useSyncExternalStore } from 'react'
import { flushSync } from 'react-dom'

/**
 * Site style, on top of the light/dark theme:
 * - studio:   the original look (grain, serif accents, WebGL hero)
 * - cinema:   the site as a film: letterbox, grain, title sequence, acts, posters, credits
 * - orbit:    futuristic 3D: a live WebGL hero, glass, glow, a skill sphere and a pinned project reel
 */
export type SiteStyle = 'studio' | 'cinema' | 'orbit'

export const STYLES: { id: SiteStyle; label: string; hint: string }[] = [
  { id: 'studio', label: 'Studio', hint: 'Editorial, grain, WebGL' },
  { id: 'cinema', label: 'Cinema', hint: 'Film grain, letterbox, title cards' },
  { id: 'orbit', label: 'Orbit', hint: '3D, particles, glass' },
]

const listeners = new Set<() => void>()

const read = (): SiteStyle => {
  const s = document.documentElement.dataset.style
  return s === 'cinema' || s === 'orbit' ? s : 'studio'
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

/** Each style arrives with its own transition: a wipe for studio, curtains opening for cinema, a warp in from depth for orbit. */
const ENTRANCES: Record<SiteStyle, { keyframes: Keyframe[]; duration: number; easing: string }> = {
  studio: {
    keyframes: [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }],
    duration: 900,
    easing: 'cubic-bezier(0.76, 0, 0.24, 1)',
  },
  cinema: {
    keyframes: [
      { clipPath: 'inset(0 50% 0 50%)', filter: 'brightness(0.15)' },
      { clipPath: 'inset(0 0 0 0)', filter: 'brightness(1)' },
    ],
    duration: 1300,
    easing: 'cubic-bezier(0.7, 0, 0.2, 1)',
  },
  orbit: {
    keyframes: [
      { opacity: 0, transform: 'scale(0.86)', filter: 'blur(18px) brightness(1.6)', clipPath: 'circle(8% at 50% 50%)' },
      { opacity: 1, transform: 'scale(1)', filter: 'blur(0) brightness(1)', clipPath: 'circle(150% at 50% 50%)' },
    ],
    duration: 1200,
    easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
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
