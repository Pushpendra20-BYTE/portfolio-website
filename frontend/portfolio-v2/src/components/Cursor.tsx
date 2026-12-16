import { useEffect, useRef, useState } from 'react'
import { finePointer, gsap, reducedMotion } from '../lib/motion'

/**
 * Two-part cursor: a dot that tracks exactly and a ring that trails.
 * Elements can set data-cursor="View" (shows a label) or data-cursor="hide".
 */
export default function Cursor() {
  const dot = useRef<HTMLDivElement>(null)
  const ring = useRef<HTMLDivElement>(null)
  const [label, setLabel] = useState('')
  const [enabled] = useState(() => finePointer() && !reducedMotion())

  useEffect(() => {
    if (!enabled || !dot.current || !ring.current) return
    document.documentElement.classList.add('has-cursor')

    const dx = gsap.quickTo(dot.current, 'x', { duration: 0.08, ease: 'power3' })
    const dy = gsap.quickTo(dot.current, 'y', { duration: 0.08, ease: 'power3' })
    const rx = gsap.quickTo(ring.current, 'x', { duration: 0.45, ease: 'power3' })
    const ry = gsap.quickTo(ring.current, 'y', { duration: 0.45, ease: 'power3' })

    const move = (e: PointerEvent) => {
      dx(e.clientX)
      dy(e.clientY)
      rx(e.clientX)
      ry(e.clientY)
    }

    const over = (e: PointerEvent) => {
      const el = (e.target as HTMLElement).closest<HTMLElement>('a, button, [data-cursor], input, textarea, label')
      const mode = el?.dataset.cursor
      if (mode === 'hide') {
        gsap.to([dot.current, ring.current], { opacity: 0, duration: 0.2 })
        return
      }
      gsap.to([dot.current, ring.current], { opacity: 1, duration: 0.2 })
      if (mode) {
        setLabel(mode)
        gsap.to(ring.current, { width: 96, height: 96, duration: 0.5, ease: 'expo.out' })
        gsap.to(dot.current, { scale: 0, duration: 0.3 })
      } else if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA')) {
        setLabel('')
        gsap.to(ring.current, { width: 4, height: 28, duration: 0.4 })
        gsap.to(dot.current, { scale: 0, duration: 0.3 })
      } else if (el) {
        setLabel('')
        gsap.to(ring.current, { width: 64, height: 64, duration: 0.5, ease: 'expo.out' })
        gsap.to(dot.current, { scale: 0, duration: 0.3 })
      } else {
        setLabel('')
        gsap.to(ring.current, { width: 34, height: 34, duration: 0.5, ease: 'expo.out' })
        gsap.to(dot.current, { scale: 1, duration: 0.3 })
      }
    }

    const down = () => gsap.to(ring.current, { scale: 0.8, duration: 0.2 })
    const up = () => gsap.to(ring.current, { scale: 1, duration: 0.4, ease: 'elastic.out(1, 0.5)' })
    const leave = () => gsap.to([dot.current, ring.current], { opacity: 0, duration: 0.3 })
    const enter = () => gsap.to([dot.current, ring.current], { opacity: 1, duration: 0.3 })

    window.addEventListener('pointermove', move)
    window.addEventListener('pointerover', over)
    window.addEventListener('pointerdown', down)
    window.addEventListener('pointerup', up)
    document.addEventListener('pointerleave', leave)
    document.addEventListener('pointerenter', enter)
    return () => {
      document.documentElement.classList.remove('has-cursor')
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerover', over)
      window.removeEventListener('pointerdown', down)
      window.removeEventListener('pointerup', up)
      document.removeEventListener('pointerleave', leave)
      document.removeEventListener('pointerenter', enter)
    }
  }, [enabled])

  if (!enabled) return null

  return (
    <>
      <div
        ref={ring}
        aria-hidden
        className="pointer-events-none fixed left-0 top-0 z-[100] grid h-[34px] w-[34px] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-fg/40 mix-blend-difference"
        style={{ borderColor: '#ece9e2', opacity: 0 }}
      >
        {label && (
          <span className="font-mono text-[11px] uppercase tracking-widest text-[#ece9e2]">{label}</span>
        )}
      </div>
      <div
        ref={dot}
        aria-hidden
        className="pointer-events-none fixed left-0 top-0 z-[100] h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#ece9e2] mix-blend-difference"
        style={{ opacity: 0 }}
      />
    </>
  )
}
