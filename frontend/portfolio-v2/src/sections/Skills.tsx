import { useRef } from 'react'
import SectionHead from '../components/SectionHead'
import { skills } from '../data/content'
import { gsap, useGSAP } from '../lib/motion'

export default function Skills() {
  const root = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      gsap.utils.toArray<HTMLElement>('[data-skill-row]').forEach((row) => {
        gsap.from(row.querySelectorAll('[data-sk]'), {
          y: 24,
          opacity: 0,
          stagger: 0.03,
          duration: 0.9,
          scrollTrigger: { trigger: row, start: 'top 88%' },
        })
        gsap.from(row.querySelector('[data-group]'), {
          xPercent: -6,
          opacity: 0,
          duration: 1.2,
          scrollTrigger: { trigger: row, start: 'top 88%' },
        })
      })
    },
    { scope: root },
  )

  return (
    <section ref={root} id="skills" className="container-x py-20 md:py-28">
      <SectionHead
        index="05"
        label="Stack"
        title={
          <>
            The tools I <span className="serif italic text-fg-2">reach for.</span>
          </>
        }
      />

      <div className="border-t border-line">
        {skills.map((g, i) => (
          <div
            data-skill-row
            key={g.group}
            className="group relative grid gap-6 overflow-hidden border-b border-line py-8 md:grid-cols-12 md:items-center md:py-10"
          >
            <span
              aria-hidden
              className="absolute inset-0 -z-10 origin-bottom scale-y-0 bg-bg-2 transition-transform duration-700 ease-expo group-hover:scale-y-100"
            />
            <div data-group className="flex items-baseline gap-5 md:col-span-5">
              <span className="font-mono text-xs text-fg-3">0{i + 1}</span>
              <h3 className="text-[clamp(2rem,4.5vw,4rem)] font-medium leading-none tracking-tight transition-[letter-spacing,color] duration-700 ease-expo group-hover:tracking-normal group-hover:text-accent">
                {g.group}
              </h3>
            </div>
            <ul className="flex flex-wrap gap-2 md:col-span-7 md:justify-end">
              {g.items.map((s) => (
                <li data-sk key={s} className="chip transition-colors duration-300 hover:!border-accent hover:!text-fg">
                  {s}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  )
}
