import { useRef } from 'react'
import { ArrowUpRight } from '../components/Icons'
import SectionHead from '../components/SectionHead'
import { certificates, education } from '../data/content'
import { gsap, useGSAP } from '../lib/motion'

export default function Credentials() {
  const root = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      gsap.from('[data-edu]', {
        y: 50,
        opacity: 0,
        stagger: 0.1,
        duration: 1.2,
        scrollTrigger: { trigger: '[data-edu-list]', start: 'top 82%' },
      })
      gsap.from('[data-cert]', {
        y: 50,
        opacity: 0,
        rotateX: -25,
        transformOrigin: 'top',
        stagger: 0.07,
        duration: 1.2,
        scrollTrigger: { trigger: '[data-cert-list]', start: 'top 85%' },
      })
    },
    { scope: root },
  )

  return (
    <section ref={root} id="credentials" className="container-x py-20 md:py-28">
      <SectionHead
        index="07"
        label="Education & certificates"
        title={
          <>
            Always <span className="serif italic text-fg-2">learning.</span>
          </>
        }
      />

      <div className="grid gap-16 lg:grid-cols-2 lg:gap-20">
        <div>
          <p className="label mb-6">Education</p>
          <ul data-edu-list className="border-t border-line">
            {education.map((e) => (
              <li data-edu key={e.title} className="grid grid-cols-[1fr_auto] gap-x-6 gap-y-1 border-b border-line py-7">
                <h3 className="text-xl font-medium tracking-tight">{e.title}</h3>
                <span className="font-mono text-sm text-fg-3">{e.period}</span>
                <p className="text-[15px] text-fg-2">{e.place}</p>
                {e.note && <span className="font-mono text-sm text-accent">{e.note}</span>}
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="label mb-6">Certificates</p>
          <ul data-cert-list className="grid gap-3 sm:grid-cols-2" style={{ perspective: 900 }}>
            {certificates.map((c) => {
              const inner = (
                <>
                  <div className="mb-10 flex items-center justify-between">
                    <span className="label !text-[10px]">{c.issuer}</span>
                    {c.href && (
                      <ArrowUpRight width={16} height={16} className="text-fg-3 transition-all duration-500 ease-expo group-hover:rotate-45 group-hover:text-accent" />
                    )}
                  </div>
                  <h3 className="text-lg font-medium leading-snug tracking-tight">{c.title}</h3>
                </>
              )
              const cls = 'spot group block h-full rounded-2xl border border-line bg-bg-2/50 p-6 transition-colors duration-500 hover:border-line-2'
              return (
                <li data-cert key={c.title}>
                  {c.href ? (
                    <a href={c.href} target="_blank" rel="noreferrer" className={cls} data-cursor="Open">
                      {inner}
                    </a>
                  ) : (
                    <div className={cls}>{inner}</div>
                  )}
                </li>
              )
            })}
          </ul>
        </div>
      </div>
    </section>
  )
}
