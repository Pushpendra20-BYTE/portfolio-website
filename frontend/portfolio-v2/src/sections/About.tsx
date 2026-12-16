import { useRef } from 'react'
import SectionHead from '../components/SectionHead'
import { profile, statement, stats } from '../data/content'
import { gsap, SplitText, useGSAP } from '../lib/motion'

export default function About() {
  const root = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      // Statement lights up word by word as you scroll through it
      const split = new SplitText('[data-statement]', { type: 'words' })
      gsap.fromTo(
        split.words,
        { opacity: 0.12 },
        {
          opacity: 1,
          stagger: 0.1,
          ease: 'none',
          scrollTrigger: { trigger: '[data-statement]', start: 'top 80%', end: 'bottom 45%', scrub: true },
        },
      )

      // Photo: wipes open, then drifts with parallax
      gsap.fromTo(
        '[data-photo]',
        { clipPath: 'inset(100% 0 0 0)' },
        { clipPath: 'inset(0% 0 0 0)', duration: 1.6, ease: 'expo.inOut', scrollTrigger: { trigger: '[data-photo]', start: 'top 80%' } },
      )
      gsap.fromTo(
        '[data-photo] img',
        { scale: 1.35, yPercent: -8 },
        { scale: 1.05, yPercent: 8, ease: 'none', scrollTrigger: { trigger: '[data-photo]', start: 'top bottom', end: 'bottom top', scrub: true } },
      )

      // Count the numbers up
      gsap.utils.toArray<HTMLElement>('[data-count]').forEach((el) => {
        const end = Number(el.dataset.count)
        const o = { v: 0 }
        gsap.to(o, {
          v: end,
          duration: 2.2,
          ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 88%' },
          onUpdate: () => (el.textContent = String(Math.round(o.v))),
        })
      })
      gsap.from('[data-stat]', {
        y: 50,
        opacity: 0,
        stagger: 0.08,
        duration: 1.2,
        scrollTrigger: { trigger: '[data-stats]', start: 'top 85%' },
      })
      return () => split.revert()
    },
    { scope: root },
  )

  return (
    <section ref={root} id="about" className="container-x py-20 md:py-28">
      <SectionHead
        index="01"
        label="About"
        title={
          <>
            Engineer by craft, <span className="serif italic text-fg-2">obsessed</span> with how software feels.
          </>
        }
      />

      <div className="grid gap-14 md:grid-cols-12 md:gap-10">
        <div className="md:col-span-4">
          <figure data-photo data-cursor="hide" className="group relative aspect-[4/5] overflow-hidden rounded-3xl bg-bg-3">
            <img
              src={profile.photo}
              alt="Portrait of Pushpendra Singh Rathore"
              className="h-full w-full object-cover object-top grayscale transition-[filter] duration-700 group-hover:grayscale-0"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-bg/80 via-transparent to-transparent" />
            <figcaption className="absolute inset-x-5 bottom-5 flex items-end justify-between">
              <span className="text-sm font-medium text-[#ece9e2]">{profile.name}</span>
              <span className="font-mono text-[10px] uppercase tracking-widest text-[#ece9e2]/70">Indore, IN</span>
            </figcaption>
          </figure>
        </div>

        <div className="flex flex-col justify-between gap-16 md:col-span-8 md:pl-8">
          <p data-statement className="text-[clamp(1.6rem,3.2vw,2.9rem)] font-medium leading-[1.15] tracking-tight">
            {statement}
          </p>

          <div className="grid gap-10 text-[15px] leading-relaxed text-fg-2 sm:grid-cols-2">
            <p>
              At InvenLogic I worked on <span className="text-fg">StokSetu</span>, an enterprise cloud ERP for inventory, sales, purchase, accounting and GST, built on
              eleven microservices — <span className="text-fg">nine in Java 21 and Spring Boot 4</span> — with a React 19 + TypeScript front end. On the side I ship things people can try: an{' '}
              <span className="text-fg">HRMS</span> with face attendance and payroll, an <span className="text-fg">AI image identifier</span> that
              runs in the browser, a <span className="text-fg">Snake</span> game, and this site.
            </p>
            <p>
              I care about the boring things that make products trustworthy: typed APIs, accessible components, keyboard flows, and a
              pipeline where every change passes type checks, unit tests and end-to-end tests before it ships.
            </p>
          </div>
        </div>
      </div>

      <dl data-stats className="mt-24 grid grid-cols-2 border-l border-t border-line md:grid-cols-3 lg:grid-cols-6">
        {stats.map((s) => (
          <div data-stat key={s.label} className="spot border-b border-r border-line p-6 md:p-8">
            <dt className="sr-only">{s.label}</dt>
            <dd>
              <div className="display mb-4 text-[clamp(2.6rem,4.5vw,4.2rem)] tabular-nums">
                <span data-count={s.value}>{s.value}</span>
                <span className="text-accent">{s.suffix}</span>
              </div>
              <p className="text-[13px] leading-snug text-fg-2" aria-hidden>
                {s.label}
              </p>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
