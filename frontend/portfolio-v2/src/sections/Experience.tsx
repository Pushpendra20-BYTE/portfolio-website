import { useRef } from 'react'
import SectionHead from '../components/SectionHead'
import { experience } from '../data/content'
import { gsap, useGSAP } from '../lib/motion'

export default function Experience() {
  const root = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      gsap.fromTo(
        '[data-progress]',
        { scaleY: 0 },
        { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '[data-timeline]', start: 'top 60%', end: 'bottom 60%', scrub: true } },
      )
      gsap.utils.toArray<HTMLElement>('[data-job]').forEach((job) => {
        const tl = gsap.timeline({ scrollTrigger: { trigger: job, start: 'top 78%' } })
        tl.from(job.querySelector('[data-dot]'), { scale: 0, duration: 0.8, ease: 'back.out(3)' })
          .from(job.querySelectorAll('[data-in]'), { y: 40, opacity: 0, stagger: 0.06, duration: 1.1 }, 0.05)
          .from(job.querySelectorAll('li'), { x: -20, opacity: 0, stagger: 0.05, duration: 0.9 }, 0.25)
        gsap.to(job.querySelector('[data-dot]'), {
          backgroundColor: 'var(--accent)',
          scrollTrigger: { trigger: job, start: 'top 60%', toggleActions: 'play none none reverse' },
          duration: 0.3,
        })
      })
    },
    { scope: root },
  )

  return (
    <section ref={root} id="experience" className="container-x py-28 md:py-40">
      <SectionHead
        index="03"
        label="Experience"
        title={
          <>
            Where I’ve been <span className="serif italic text-fg-2">shipping.</span>
          </>
        }
      />

      <div data-timeline className="relative">
        <div className="absolute bottom-0 left-[7px] top-0 w-px bg-line md:left-[calc(25%+7px)]" aria-hidden>
          <div data-progress className="h-full w-full origin-top bg-accent" />
        </div>

        <ol className="space-y-24">
          {experience.map((job) => (
            <li data-job key={job.role + job.company} className="relative grid gap-6 pl-10 md:grid-cols-4 md:gap-12 md:pl-0">
              <span
                data-dot
                className="absolute left-0 top-1.5 h-[15px] w-[15px] rounded-full border-2 border-bg bg-line-2 md:left-[25%]"
                aria-hidden
              />
              <div className="md:pr-12 md:text-right">
                <p data-in className="font-mono text-sm text-fg">
                  {job.period}
                </p>
                <p data-in className="mt-1 text-[13px] text-fg-3">
                  {job.place}
                </p>
                {job.current && (
                  <span data-in className="chip mt-3 !border-accent/40 !text-accent">
                    Current
                  </span>
                )}
              </div>
              <div className="md:col-span-3 md:pl-12">
                <h3 data-in className="text-[clamp(1.6rem,3vw,2.5rem)] font-medium leading-tight tracking-tight">
                  {job.role}
                </h3>
                <p data-in className="serif mt-1 text-2xl italic text-fg-2">
                  {job.company}
                </p>
                <p data-in className="mt-5 max-w-2xl text-fg-2">
                  {job.summary}
                </p>
                <ul className="mt-6 max-w-3xl space-y-3">
                  {job.points.map((p) => (
                    <li key={p} className="flex gap-4 text-[15px] leading-relaxed text-fg-2">
                      <span className="mt-[0.7em] h-px w-4 shrink-0 bg-accent" aria-hidden />
                      <span>{p}</span>
                    </li>
                  ))}
                </ul>
                <div data-in className="mt-6 flex flex-wrap gap-2">
                  {job.stack.map((s) => (
                    <span key={s} className="chip">
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
