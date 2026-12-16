import { useRef } from 'react'
import { nav, profile, socials } from '../data/content'
import { gsap, scrollToTarget, useGSAP } from '../lib/motion'

export default function Footer() {
  const root = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      gsap.from('[data-giant] span', {
        yPercent: 100,
        stagger: 0.04,
        ease: 'none',
        scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom bottom', scrub: true },
      })
      // The link grid trails behind the scroll, so the footer seems to rise from under the page
      gsap.from('[data-footer-grid]', {
        yPercent: -45,
        opacity: 0.3,
        ease: 'none',
        scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'top 30%', scrub: true },
      })
    },
    { scope: root },
  )

  return (
    <footer ref={root} className="relative overflow-hidden border-t border-line pt-16">
      <div data-footer-grid className="container-x grid gap-10 pb-10 sm:grid-cols-3">
        <div>
          <p className="label mb-4">Menu</p>
          <ul className="space-y-1.5">
            {nav.map((n) => (
              <li key={n.id}>
                <button data-hover-scramble onClick={() => scrollToTarget(`#${n.id}`)} className="text-fg-2 transition-colors hover:text-fg">
                  {n.label}
                </button>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="label mb-4">Profiles</p>
          <ul className="space-y-1.5">
            {socials.map((s) => (
              <li key={s.label}>
                <a data-hover-scramble href={s.href} target="_blank" rel="noreferrer" className="text-fg-2 transition-colors hover:text-fg">
                  {s.label} ↗
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div className="sm:text-right">
          <p className="label mb-4">Shortcuts</p>
          <ul className="space-y-1.5 font-mono text-[13px] text-fg-2">
            <li>Ctrl K — command menu</li>
            <li>Alt 1–6 — jump to section</li>
            <li>Alt T — light / dark</li>
            <li>Alt S — next style</li>
          </ul>
        </div>
      </div>

      <div data-giant aria-hidden className="display flex select-none justify-center overflow-hidden whitespace-nowrap px-2 pb-[1.5vw] text-[17.5vw] leading-[0.8] text-fg">
        {'Pushpendra'.split('').map((c, i) => (
          <span key={i} className="inline-block">
            {c}
          </span>
        ))}
      </div>

      <div className="container-x flex flex-wrap items-center justify-between gap-4 border-t border-line py-6 font-mono text-xs text-fg-3">
        <span>© 2026 {profile.name}</span>
        <span>Built with React, TypeScript, GSAP and WebGL</span>
        <button onClick={() => scrollToTarget(0)} className="transition-colors hover:text-fg">
          Back to top ↑
        </button>
      </div>
    </footer>
  )
}
