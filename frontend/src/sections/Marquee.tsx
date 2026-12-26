import { useRef } from 'react'
import { marquee } from '../data/content'
import { gsap, reducedMotion, ScrollTrigger, useGSAP } from '../lib/motion'

/** Two endless rows of the stack. Scrolling speeds them up and flips direction. */
export default function Marquee() {
  const root = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      if (reducedMotion()) return
      const rows = gsap.utils.toArray<HTMLElement>('[data-row]')
      const tweens = rows.map((row, i) =>
        gsap.fromTo(row, { xPercent: i % 2 ? -50 : 0 }, { xPercent: i % 2 ? 0 : -50, duration: 40, ease: 'none', repeat: -1 }),
      )
      let dir = 1
      ScrollTrigger.create({
        onUpdate: (self) => {
          const v = self.getVelocity()
          if (self.direction !== dir) dir = self.direction
          const boost = gsap.utils.clamp(1, 6, 1 + Math.abs(v) / 400)
          tweens.forEach((t) => {
            gsap.to(t, { timeScale: boost * dir, duration: 0.2, overwrite: true })
            gsap.to(t, { timeScale: dir, duration: 1.2, delay: 0.2, overwrite: false })
          })
          gsap.to('[data-skew]', { skewX: gsap.utils.clamp(-8, 8, v / -300), duration: 0.4, overwrite: true })
        },
      })
    },
    { scope: root },
  )

  const row = (outlined: boolean) =>
    [...marquee, ...marquee].map((m, i) => (
      <span key={i} className="flex items-center gap-[4vw] pr-[4vw]">
        <span className={outlined ? 'outline-text serif italic' : ''}>{m}</span>
        <span className="text-[0.4em] text-accent">✦</span>
      </span>
    ))

  return (
    <div ref={root} className="relative overflow-hidden border-y border-line py-8" aria-label="Technologies I use">
      <div data-skew className="space-y-2 text-[clamp(2.2rem,6vw,5.5rem)] font-medium leading-none tracking-tight">
        <div data-row className="flex w-max whitespace-nowrap">
          {row(false)}
        </div>
        <div data-row className="flex w-max whitespace-nowrap text-fg-3" aria-hidden>
          {row(true)}
        </div>
      </div>
    </div>
  )
}
