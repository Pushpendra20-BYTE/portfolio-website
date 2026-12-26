import { useEffect, useRef, useState } from 'react'
import { nav, profile, socials } from '../data/content'
import { gsap, lockScroll, ScrollTrigger, scrollToTarget, useGSAP } from '../lib/motion'
import { useTheme } from '../lib/theme'
import { openPalette } from '../lib/actions'
import { Moon, Search, Sun } from './Icons'
import StylePicker from './StylePicker'

function useClock() {
  const fmt = () =>
    new Intl.DateTimeFormat('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: profile.timezone }).format(new Date())
  const [time, setTime] = useState(fmt)
  useEffect(() => {
    const t = setInterval(() => setTime(fmt()), 15_000)
    return () => clearInterval(t)
  }, [])
  return time
}

export default function Nav({ ready }: { ready: boolean }) {
  const bar = useRef<HTMLElement>(null)
  const menu = useRef<HTMLDivElement>(null)
  const [current, setCurrent] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)
  const menuOpenRef = useRef(false)
  useEffect(() => {
    menuOpenRef.current = menuOpen
  }, [menuOpen])
  const { theme, toggle } = useTheme()
  const time = useClock()

  // Slide in after the preloader; hide on scroll down, show on scroll up.
  useGSAP(() => {
    if (!ready) return
    gsap.fromTo(bar.current, { yPercent: -120, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 1.2, delay: 0.6 })
    ScrollTrigger.create({
      start: 'top -120',
      onUpdate: (self) => {
        if (menuOpenRef.current) return
        gsap.to(bar.current, { yPercent: self.direction === 1 ? -120 : 0, duration: 0.6, ease: 'expo.out', overwrite: 'auto' })
      },
    })
    nav.forEach((n) =>
      ScrollTrigger.create({
        trigger: `#${n.id}`,
        start: 'top 50%',
        end: 'bottom 50%',
        onToggle: (self) => self.isActive && setCurrent(n.id),
        onLeaveBack: () => n.id === nav[0].id && setCurrent(''),
      }),
    )
  }, [ready])

  useEffect(() => {
    const el = menu.current
    if (!el) return
    lockScroll(menuOpen)
    if (menuOpen) {
      gsap.set(el, { display: 'flex' })
      gsap.fromTo(el, { clipPath: 'circle(0% at 100% 0%)' }, { clipPath: 'circle(150% at 100% 0%)', duration: 1, ease: 'expo.inOut' })
      gsap.fromTo(el.querySelectorAll('[data-m]'), { yPercent: 110 }, { yPercent: 0, stagger: 0.05, delay: 0.35, duration: 1 })
    } else if (el.style.display === 'flex') {
      gsap.to(el, { clipPath: 'circle(0% at 100% 0%)', duration: 0.7, ease: 'expo.inOut', onComplete: () => gsap.set(el, { display: 'none' }) })
    }
  }, [menuOpen])

  const go = (id: string) => {
    setMenuOpen(false)
    setTimeout(() => scrollToTarget(id === 'top' ? 0 : `#${id}`), menuOpen ? 450 : 0)
  }

  return (
    <>
      <header ref={bar} className="fixed inset-x-0 top-0 z-[70]" style={{ visibility: 'hidden' }}>
        <div className="container-x flex h-20 items-center justify-between gap-6">
          <button onClick={() => go('top')} className="group flex items-center gap-3" aria-label="Back to top">
            <span className="serif text-3xl italic leading-none">p.</span>
            <span className="hidden flex-col text-left leading-tight sm:flex">
              <span className="text-[13px] font-medium">Pushpendra S. Rathore</span>
              <span className="font-mono text-[10px] text-fg-3">Indore · {time} IST</span>
            </span>
          </button>

          <nav aria-label="Primary" className="hidden items-center rounded-full border border-line bg-bg/50 px-2 py-1.5 backdrop-blur-xl lg:flex">
            {nav.map((n) => (
              <button
                key={n.id}
                onClick={() => go(n.id)}
                aria-current={current === n.id ? 'true' : undefined}
                className={`group relative rounded-full px-4 py-1.5 text-[13px] transition-colors ${current === n.id ? 'text-fg' : 'text-fg-2 hover:text-fg'}`}
              >
                {current === n.id && <span className="absolute inset-0 -z-10 rounded-full bg-fg/[0.08]" />}
                <span className="relative block h-[1.3em] overflow-hidden leading-[1.3em]">
                  <span className="block transition-transform duration-500 ease-expo group-hover:-translate-y-full">{n.label}</span>
                  <span className="block transition-transform duration-500 ease-expo group-hover:-translate-y-full" aria-hidden>
                    {n.label}
                  </span>
                </span>
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <StylePicker className="hidden md:flex" />
            <button
              onClick={openPalette}
              className="hidden items-center gap-2 rounded-full border border-line bg-bg/50 py-2 pl-3 pr-2 text-[12px] text-fg-2 backdrop-blur-xl transition-colors hover:text-fg md:flex"
              aria-label="Open command menu"
            >
              <Search width={14} height={14} />
              <span>Search</span>
              <kbd className="rounded-md border border-line px-1.5 font-mono text-[10px]">Ctrl K</kbd>
            </button>
            <button
              onClick={toggle}
              className="grid h-10 w-10 place-items-center rounded-full border border-line bg-bg/50 backdrop-blur-xl transition-transform duration-500 hover:rotate-45"
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            >
              {theme === 'dark' ? <Sun width={16} height={16} /> : <Moon width={16} height={16} />}
            </button>
            <button
              onClick={() => setMenuOpen((o) => !o)}
              className="relative z-[75] grid h-10 w-10 place-items-center rounded-full bg-fg text-bg lg:hidden"
              aria-expanded={menuOpen}
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            >
              <span className={`absolute h-[1.5px] w-4 bg-current transition-transform duration-500 ${menuOpen ? 'rotate-45' : '-translate-y-[3px]'}`} />
              <span className={`absolute h-[1.5px] w-4 bg-current transition-transform duration-500 ${menuOpen ? '-rotate-45' : 'translate-y-[3px]'}`} />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile menu */}
      <div ref={menu} className="fixed inset-0 z-[72] flex-col justify-between bg-bg-2 px-6 pb-10 pt-28" style={{ display: 'none' }}>
        <ul className="space-y-1">
          {nav.map((n, i) => (
            <li key={n.id} className="line-mask">
              <button data-m onClick={() => go(n.id)} className="flex items-baseline gap-4 text-[13vw] font-medium leading-[1.05] tracking-tight">
                <span className="font-mono text-xs text-fg-3">0{i + 1}</span>
                {n.label}
              </button>
            </li>
          ))}
        </ul>
        <StylePicker size="lg" className="self-start" />
        <div className="flex flex-wrap gap-x-6 gap-y-2">
          {socials.map((s) => (
            <span key={s.label} className="line-mask">
              <a data-m href={s.href} target="_blank" rel="noreferrer" className="text-sm text-fg-2">
                {s.label} ↗
              </a>
            </span>
          ))}
        </div>
      </div>
    </>
  )
}
