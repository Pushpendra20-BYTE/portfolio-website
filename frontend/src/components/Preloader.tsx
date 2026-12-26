import { useRef } from 'react'
import { gsap, lockScroll, reducedMotion, useGSAP } from '../lib/motion'

const words = ['Design', 'Build', 'Test', 'Ship']

/** Counter from 0 to 100 with cycling words, then the panel lifts away. */
export default function Preloader({ onDone }: { onDone: () => void }) {
  const root = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      if (reducedMotion()) {
        onDone()
        gsap.set(root.current, { display: 'none' })
        return
      }
      // Seen it already this session: just lift the curtain
      let seen = false
      try {
        seen = sessionStorage.getItem('psr-intro') === '1'
        sessionStorage.setItem('psr-intro', '1')
      } catch {
        /* storage blocked: play the full intro */
      }
      if (seen) {
        gsap.set('[data-fade]', { opacity: 0 })
        gsap
          .timeline({ onComplete: () => gsap.set(root.current, { display: 'none' }) })
          .add(onDone, 0.1)
          .to(root.current, { clipPath: 'inset(0 0 100% 0)', duration: 0.9, ease: 'expo.inOut' }, 0.1)
        return
      }
      lockScroll(true)
      const counter = { v: 0 }
      const num = root.current!.querySelector<HTMLElement>('[data-num]')!
      const tl = gsap.timeline({
        onComplete: () => {
          lockScroll(false)
          gsap.set(root.current, { display: 'none' })
        },
      })

      tl.from('[data-word]', { yPercent: 110, stagger: 0.42, duration: 0.5, ease: 'power3.out' }, 0)
        .to('[data-word]:not(:last-child)', { yPercent: -110, stagger: 0.42, duration: 0.5, ease: 'power3.in' }, 0.32)
        .to(counter, {
          v: 100,
          duration: 2.1,
          ease: 'power2.inOut',
          onUpdate: () => (num.textContent = String(Math.round(counter.v)).padStart(3, '0')),
        }, 0)
        .to('[data-bar]', { scaleX: 1, duration: 2.1, ease: 'power2.inOut' }, 0)
        .to('[data-fade]', { opacity: 0, y: -20, duration: 0.5, ease: 'power2.in' }, 2.25)
        .add(onDone, 2.45)
        .to(root.current, { clipPath: 'inset(0 0 100% 0)', duration: 1.1, ease: 'expo.inOut' }, 2.45)
    },
    { scope: root },
  )

  return (
    <div
      ref={root}
      className="fixed inset-0 z-[95] flex flex-col justify-between bg-bg-2 p-[clamp(1.25rem,4vw,3.5rem)]"
      style={{ clipPath: 'inset(0 0 0% 0)' }}
      aria-hidden
    >
      <div data-fade className="label flex justify-between">
        <span>Pushpendra Singh Rathore</span>
        <span>Portfolio · 2026</span>
      </div>

      <div data-fade className="flex items-end justify-between gap-8">
        <div className="relative h-[1.1em] overflow-hidden text-[clamp(2.5rem,8vw,7rem)] leading-none">
          {words.map((w, i) => (
            <span key={w} data-word className={`serif absolute left-0 top-0 italic ${i === words.length - 1 ? 'text-accent' : ''}`}>
              {w}.
            </span>
          ))}
        </div>
        <span data-num className="display font-mono text-[clamp(3rem,10vw,9rem)] tabular-nums text-fg">
          000
        </span>
      </div>

      <div data-fade className="absolute inset-x-0 bottom-0 h-[2px] bg-line">
        <div data-bar className="h-full origin-left scale-x-0 bg-accent" />
      </div>
    </div>
  )
}
