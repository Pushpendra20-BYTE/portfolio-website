import { useRef, type ReactNode } from 'react'
import { gsap, scramble, SplitText, useGSAP } from '../lib/motion'

/** Numbered section heading whose lines rise out of a mask as it enters. */
export default function SectionHead({ index, label, title, aside }: { index: string; label: string; title: ReactNode; aside?: ReactNode }) {
  const root = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const split = new SplitText('[data-h]', { type: 'lines', mask: 'lines', linesClass: 'pb-[0.08em]' })
      gsap.from(split.lines, {
        yPercent: 110,
        stagger: 0.1,
        duration: 1.4,
        scrollTrigger: { trigger: root.current, start: 'top 82%' },
      })
      gsap.from('[data-meta]', {
        opacity: 0,
        y: 16,
        duration: 1,
        scrollTrigger: {
          trigger: root.current,
          start: 'top 85%',
          onEnter: () => root.current?.querySelectorAll('[data-scramble]').forEach((el) => scramble(el)),
        },
      })
      gsap.from('[data-rule]', {
        scaleX: 0,
        transformOrigin: 'left',
        duration: 1.6,
        ease: 'expo.inOut',
        scrollTrigger: { trigger: root.current, start: 'top 88%' },
      })
      return () => split.revert()
    },
    { scope: root },
  )

  return (
    <div ref={root} className="section-head mb-12 md:mb-16">
      <div data-meta className="label mb-6 flex items-center justify-between">
        <span>
          <span className="text-accent">{index}</span> — <span data-scramble>{label}</span>
        </span>
        {aside}
      </div>
      <div data-rule className="mb-10 h-px bg-line-2" />
      <h2 data-h className="display max-w-5xl text-[clamp(2.4rem,6.5vw,6rem)]">
        {title}
      </h2>
    </div>
  )
}
