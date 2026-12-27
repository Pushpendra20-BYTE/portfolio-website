import Lenis from 'lenis'
import { isStill, onStill } from './still'

/** Eases the mouse wheel, so the camera glides instead of stepping. Touch screens keep their own scrolling, which is already smooth. */
let lenis: Lenis | null = null

export function startSmoothScroll() {
  const apply = () => {
    lenis?.destroy()
    lenis = isStill() ? null : new Lenis({ autoRaf: true, lerp: 0.11, allowNestedScroll: true, prevent: (el) => !!el.closest('dialog') })
  }
  apply()
  const unwatch = onStill(apply)
  return () => {
    unwatch()
    lenis?.destroy()
    lenis = null
  }
}

/** Glides to a section, or to the top */
export function glideTo(target: HTMLElement | null) {
  if (!lenis) {
    if (target) target.scrollIntoView()
    else window.scrollTo(0, 0)
    return
  }
  const distance = Math.abs(target ? target.getBoundingClientRect().top : window.scrollY) / window.innerHeight
  lenis.scrollTo(target ?? 0, { duration: Math.min(2.4, 0.9 + distance * 0.12), easing: (t) => 1 - (1 - t) ** 4 })
}

/** Forgets any glide in progress: call before the page changes under it */
export function haltScroll() {
  lenis?.stop()
  lenis?.start()
}
