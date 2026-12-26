import { lazy, Suspense, useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from 'react'
import Button from '../components/Button'
import { ArrowUpRight, Copy, Download, GitHub, SocialIcon } from '../components/Icons'
import StylePicker from '../components/StylePicker'
import { certificates, education, erp, experience, profile, projects, skills, socials, stats, statement } from '../data/content'
import { copyEmail } from '../lib/actions'
import { finePointer, gsap, reducedMotion, ScrollTrigger, SplitText, useGSAP } from '../lib/motion'
import { useTheme } from '../lib/theme'
import { Art } from '../sections/Projects'
import { goTo, ThemeButton, useActiveSection, useClock, useReveal } from './shared'

/*
 * Orbit style: a futuristic 3D portfolio. A live WebGL hero (core + eleven orbiting service nodes),
 * a scroll-revealed statement, a rotating skill sphere, a pinned horizontal project reel,
 * a timeline that draws itself, and a glowing contact finale. All content comes from data/content.ts.
 */

const OrbitScene = lazy(() => import('./orbit/OrbitScene'))

const SECTIONS = [
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'experience', label: 'Experience' },
  { id: 'education', label: 'Education' },
  { id: 'contact', label: 'Contact' },
]
const IDS = SECTIONS.map((s) => s.id)

/** Achievements, taken only from facts already on the site. */
const ACHIEVEMENTS = [
  { value: '246', label: 'merge conflicts resolved in one major backend release — no feature lost' },
  { value: '7', label: 'backend releases integrated in under a month at InvenLogic' },
  { value: '“C”', label: 'NCC Air Wing certificate — 3rd place in the relay race, NCC camp 2022' },
  { value: '7.9', label: 'CGPA in the Master of Computer Applications' },
]

/* ------------------------------------------------------------------ */

function tilt(e: PointerEvent<HTMLElement>, max = 8) {
  if (!finePointer()) return
  const el = e.currentTarget
  const r = el.getBoundingClientRect()
  const x = (e.clientX - r.left) / r.width
  const y = (e.clientY - r.top) / r.height
  el.style.setProperty('--ry', `${(x - 0.5) * max}deg`)
  el.style.setProperty('--rx', `${-(y - 0.5) * max}deg`)
  el.style.setProperty('--mx', `${x * 100}%`)
  el.style.setProperty('--my', `${y * 100}%`)
}
function untilt(e: PointerEvent<HTMLElement>) {
  e.currentTarget.style.setProperty('--rx', '0deg')
  e.currentTarget.style.setProperty('--ry', '0deg')
}

function Eyebrow({ n, children }: { n: string; children: ReactNode }) {
  return (
    <p className="orbit-eyebrow mb-5 flex items-center gap-3">
      <span className="orbit-eyebrow-n">{n}</span>
      <span className="h-px w-10 bg-gradient-to-r from-accent to-transparent" />
      <span>{children}</span>
    </p>
  )
}

function Heading({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <h2 className={`orbit-h2 text-[clamp(2.4rem,5.6vw,5rem)] font-semibold leading-[0.98] tracking-[-0.045em] ${className}`}>{children}</h2>
}

const Grad = ({ children }: { children: ReactNode }) => <span className="orbit-grad">{children}</span>

/** Rotating 3D sphere of every skill; a hovered group lights up its own items. */
function SkillSphere({ focus }: { focus: string | null }) {
  const items = useMemo(() => {
    const seen = new Map<string, string[]>()
    skills.forEach((g) => g.items.forEach((t) => seen.set(t, [...(seen.get(t) ?? []), g.group])))
    return [...seen.entries()].map(([label, groups]) => ({ label, groups }))
  }, [])
  const box = useRef<HTMLDivElement>(null)
  const refs = useRef<(HTMLSpanElement | null)[]>([])
  const spin = useRef({ x: 0.0025, y: 0.004, ax: 0, ay: 0 })

  useEffect(() => {
    const n = items.length
    const pts = items.map((_, i) => {
      const y = 1 - (i / (n - 1)) * 2
      const r = Math.sqrt(1 - y * y)
      const th = Math.PI * (3 - Math.sqrt(5)) * i
      return [Math.cos(th) * r, y, Math.sin(th) * r]
    })
    const reduce = reducedMotion()
    let raf = 0
    let visible = true
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting))
    if (box.current) io.observe(box.current)
    const frame = () => {
      raf = requestAnimationFrame(frame)
      if (!visible || !box.current) return
      const R = box.current.clientWidth * 0.42
      const s = spin.current
      if (!reduce) {
        s.ax += s.x
        s.ay += s.y
      }
      const [cx, sx, cy, sy] = [Math.cos(s.ax), Math.sin(s.ax), Math.cos(s.ay), Math.sin(s.ay)]
      pts.forEach(([x, y, z], i) => {
        const el = refs.current[i]
        if (!el) return
        const y1 = y * cx - z * sx
        const z1 = y * sx + z * cx
        const x2 = x * cy + z1 * sy
        const z2 = -x * sy + z1 * cy
        const depth = (z2 + 1) / 2
        el.style.transform = `translate(-50%, -50%) translate3d(${x2 * R}px, ${y1 * R}px, 0) scale(${0.6 + depth * 0.55})`
        el.style.zIndex = String(Math.round(depth * 100))
        el.style.setProperty('--depth', depth.toFixed(3))
      })
    }
    frame()
    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
    }
  }, [items])

  const steer = (e: PointerEvent<HTMLDivElement>) => {
    if (!finePointer()) return
    const r = e.currentTarget.getBoundingClientRect()
    spin.current.y = ((e.clientX - r.left) / r.width - 0.5) * 0.02
    spin.current.x = -((e.clientY - r.top) / r.height - 0.5) * 0.02
  }

  return (
    <div
      ref={box}
      onPointerMove={steer}
      onPointerLeave={() => Object.assign(spin.current, { x: 0.0025, y: 0.004 })}
      className="orbit-sphere relative mx-auto aspect-square w-full max-w-[34rem]"
      role="list"
      aria-label="All skills"
    >
      <div className="orbit-sphere-glow" aria-hidden />
      {items.map((it, i) => (
        <span
          key={it.label}
          ref={(el) => void (refs.current[i] = el)}
          role="listitem"
          className={`orbit-tag ${focus ? (it.groups.includes(focus) ? 'is-on' : 'is-off') : ''}`}
        >
          {it.label}
        </span>
      ))}
    </div>
  )
}

/* ------------------------------------------------------------------ */

export default function OrbitLayout({ ready = true }: { ready?: boolean }) {
  const root = useRef<HTMLDivElement>(null)
  const hero = useRef<HTMLElement>(null)
  const progress = useRef(0)
  const [heroOn, setHeroOn] = useState(true)
  const [focus, setFocus] = useState<string | null>(null)
  const [roleIdx, setRoleIdx] = useState(0)
  const { theme } = useTheme()
  const active = useActiveSection(IDS)
  const time = useClock()
  const reduced = useMemo(() => reducedMotion(), [])
  useReveal(root)

  // Pause the WebGL scene while the hero is off screen.
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setHeroOn(e.isIntersecting))
    if (hero.current) io.observe(hero.current)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    if (reduced) return
    const t = setInterval(() => setRoleIdx((i) => (i + 1) % profile.roles.length), 2400)
    return () => clearInterval(t)
  }, [reduced])

  // Floating hero chips drift opposite to the pointer for depth.
  const parallax = (e: PointerEvent<HTMLElement>) => {
    if (!finePointer()) return
    e.currentTarget.style.setProperty('--px', `${(e.clientX / innerWidth - 0.5) * 2}`)
    e.currentTarget.style.setProperty('--py', `${(e.clientY / innerHeight - 0.5) * 2}`)
  }

  useGSAP(
    () => {
      ScrollTrigger.create({
        trigger: hero.current,
        start: 'top top',
        end: 'bottom top',
        onUpdate: (st) => (progress.current = st.progress),
      })
      if (reducedMotion()) return

      // Name: characters rise and unfold in 3D once the preloader is gone.
      if (ready) {
        const split = SplitText.create('.orbit-name-line', { type: 'chars', charsClass: 'orbit-char' })
        gsap.from(split.chars, { yPercent: 110, rotateX: -80, opacity: 0, duration: 1.3, ease: 'expo.out', stagger: 0.035, delay: 0.15 })
        gsap.from('.orbit-hero-in', { y: 24, opacity: 0, filter: 'blur(8px)', duration: 1.2, stagger: 0.1, delay: 0.6, ease: 'expo.out' })
      }

      // Statement: words light up as they scroll through the middle of the screen.
      const words = SplitText.create('.orbit-statement', { type: 'words', wordsClass: 'orbit-word' })
      gsap.fromTo(
        words.words,
        { opacity: 0.14 },
        { opacity: 1, stagger: 0.08, ease: 'none', scrollTrigger: { trigger: '.orbit-statement', start: 'top 80%', end: 'bottom 45%', scrub: true } },
      )

      // Numbers count up the first time they appear.
      gsap.utils.toArray<HTMLElement>('[data-count]').forEach((el) => {
        const end = Number(el.dataset.count)
        const o = { v: 0 }
        gsap.to(o, {
          v: end,
          duration: 1.8,
          ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 90%', once: true },
          onUpdate: () => (el.textContent = String(Math.round(o.v))),
        })
      })

      // Timeline fills as you read it.
      gsap.fromTo('.orbit-line-fill', { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '.orbit-timeline', start: 'top 70%', end: 'bottom 60%', scrub: true } })

      // Projects: a pinned horizontal reel on wide screens.
      const mm = gsap.matchMedia()
      mm.add('(min-width: 1024px)', () => {
        const track = document.querySelector<HTMLElement>('.orbit-reel-track')
        const pin = document.querySelector<HTMLElement>('.orbit-reel')
        if (!track || !pin) return
        const dist = () => track.scrollWidth - pin.clientWidth
        gsap.to(track, {
          x: () => -dist(),
          ease: 'none',
          scrollTrigger: { trigger: pin, start: 'top top', end: () => `+=${dist()}`, pin: true, scrub: 0.6, invalidateOnRefresh: true, anticipatePin: 1 },
        })
      })
    },
    // revertOnUpdate: the run before the preloader finished must be undone, or its pin and triggers stay alive
    { scope: root, dependencies: [ready], revertOnUpdate: true },
  )

  return (
    <div ref={root} className="orbit">
      {/* ---------- Floating glass header ---------- */}
      <header className="fixed inset-x-0 top-0 z-[70] px-3 pt-3 md:px-6 md:pt-4">
        <div className="orbit-glass mx-auto flex max-w-[1400px] items-center justify-between gap-3 rounded-2xl px-3 py-2 md:px-4">
          <button onClick={() => goTo('top')} className="flex items-center gap-2.5" aria-label="Back to top">
            <span className="orbit-logo" aria-hidden />
            <span className="text-sm font-semibold tracking-tight">
              {profile.first} <span className="text-fg-3">/ dev</span>
            </span>
          </button>
          <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
            {SECTIONS.map((s) => (
              <button
                key={s.id}
                onClick={() => goTo(s.id)}
                aria-current={active === s.id ? 'true' : undefined}
                className={`orbit-nav relative rounded-xl px-3.5 py-2 text-[13px] transition-colors ${active === s.id ? 'is-active text-fg' : 'text-fg-2 hover:text-fg'}`}
              >
                {s.label}
              </button>
            ))}
          </nav>
          <div className="flex items-center gap-1.5">
            <StylePicker className="!border-0 !bg-transparent" />
            <ThemeButton className="rounded-xl !border-0 !bg-transparent" />
          </div>
        </div>
      </header>

      {/* Mobile section dock */}
      <nav aria-label="Sections" className="orbit-glass fixed inset-x-3 bottom-3 z-[70] flex gap-1 overflow-x-auto rounded-2xl p-1.5 lg:hidden">
        {SECTIONS.map((s) => (
          <button
            key={s.id}
            onClick={() => goTo(s.id)}
            className={`shrink-0 rounded-xl px-3.5 py-2 text-xs transition-colors ${active === s.id ? 'bg-accent text-accent-ink' : 'text-fg-2'}`}
          >
            {s.label}
          </button>
        ))}
      </nav>

      <main id="main">
        {/* ================= HERO ================= */}
        <section id="top" ref={hero} onPointerMove={parallax} className="orbit-hero relative flex min-h-[100svh] items-end overflow-hidden md:items-center" aria-label="Introduction">
          <div className="absolute inset-0" aria-hidden>
            <Suspense fallback={<div className="orbit-scene-fallback" />}>
              <OrbitScene progress={progress} active={heroOn} light={theme === 'light'} reduced={reduced} nodes={erp.services.length} />
            </Suspense>
          </div>
          <div className="orbit-hero-fade" aria-hidden />

          {/* Floating chips around the core */}
          <div className="pointer-events-none absolute inset-0 hidden lg:block" aria-hidden>
            {['Java 21', 'Spring Boot 4', 'Microservices', 'React 19'].map((t, i) => (
              <span key={t} className={`orbit-float orbit-float-${i}`}>
                <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                {t}
              </span>
            ))}
          </div>

          <div className="relative mx-auto w-full max-w-[1400px] px-5 pb-24 pt-[42svh] md:px-10 md:pb-28 md:pt-28">
            <div className="max-w-[46rem]">
              <p className="orbit-hero-in orbit-chip w-fit">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                </span>
                Open to full-time roles · {profile.location}
              </p>
              <h1 className="mt-5 text-[clamp(3rem,8.4vw,7.8rem)] md:mt-7 font-semibold leading-[0.9] tracking-[-0.055em]" style={{ perspective: '800px' }}>
                <span className="orbit-name-line block overflow-hidden pb-[0.06em]">{profile.first}</span>
                <span className="orbit-name-line orbit-grad-anim -mb-[0.1em] block overflow-hidden pb-[0.18em]">Singh {profile.last}</span>
              </h1>
              <p className="orbit-hero-in mt-6 flex flex-wrap items-center gap-x-3 text-xl font-medium md:text-2xl">
                <span className="text-fg-2">{profile.role} —</span>
                <span className="orbit-roller" aria-live="polite">
                  <span key={roleIdx} className="orbit-roller-item">
                    {profile.roles[roleIdx]}
                  </span>
                </span>
              </p>
              <p className="orbit-hero-in mt-5 max-w-xl text-[15px] leading-relaxed text-fg-2 md:text-base">{profile.intro}</p>
              <div className="orbit-hero-in mt-9 flex flex-wrap items-center gap-3">
                <Button
                  href="#projects"
                  onClick={(e) => {
                    e.preventDefault()
                    goTo('projects')
                  }}
                  icon={<ArrowUpRight width={16} height={16} />}
                >
                  View projects
                </Button>
                <Button variant="ghost" href={profile.resume} target="_blank" rel="noreferrer" icon={<Download width={16} height={16} />}>
                  Resume
                </Button>
                <div className="ml-1 flex gap-1.5">
                  {socials.map((s) => (
                    <a key={s.label} href={s.href} target="_blank" rel="noreferrer" aria-label={s.label} title={s.label} className="orbit-icon-btn">
                      <SocialIcon label={s.label} width={17} height={17} />
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <button onClick={() => goTo('about')} className="orbit-scroll-cue absolute bottom-8 left-1/2 hidden -translate-x-1/2 md:flex" aria-label="Scroll to About">
            <span className="orbit-mouse" />
            <span className="label">Scroll</span>
          </button>
        </section>

        <div className="mx-auto max-w-[1400px] px-5 md:px-10">
          {/* ================= ABOUT ================= */}
          <section id="about" className="scroll-mt-24 py-24 md:py-36" aria-label="About">
            <div className="grid items-start gap-12 lg:grid-cols-12 lg:gap-16">
              <div className="lg:col-span-5" data-reveal>
                <div onPointerMove={(e) => tilt(e, 10)} onPointerLeave={untilt} className="orbit-portrait relative mx-auto max-w-md">
                  <div className="orbit-portrait-ring" aria-hidden />
                  <div className="relative overflow-hidden rounded-[2rem]">
                    <img src={profile.photo} alt={profile.name} className="aspect-[4/5] w-full object-cover object-[50%_25%]" loading="lazy" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                    <div className="orbit-shine" aria-hidden />
                    <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-5 text-white">
                      <div>
                        <p className="text-lg font-semibold">{profile.name}</p>
                        <p className="text-sm text-white/70">{profile.role}</p>
                      </div>
                      <p className="font-mono text-xs text-white/70">
                        {time.hm}:{time.s} IST
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7">
                <Eyebrow n="01">About me</Eyebrow>
                <p className="orbit-statement text-[clamp(1.7rem,3.2vw,2.9rem)] font-medium leading-[1.18] tracking-[-0.03em]">{statement}</p>
                <p className="mt-8 max-w-2xl text-[15px] leading-relaxed text-fg-2 md:text-base" data-reveal>
                  At InvenLogic I worked on <span className="text-fg">{erp.title}</span> — {erp.blurb.charAt(0).toLowerCase() + erp.blurb.slice(1)}
                </p>
                <div className="mt-12 grid grid-cols-2 gap-x-6 gap-y-9 sm:grid-cols-3">
                  {stats.map((s, i) => (
                    <div key={s.label} data-reveal style={{ '--d': `${i * 70}ms` } as CSSProperties}>
                      <p className="orbit-stat text-[clamp(2.4rem,4vw,3.4rem)] font-semibold leading-none tracking-[-0.04em]">
                        <span data-count={s.value}>{s.value}</span>
                        {s.suffix}
                      </p>
                      <p className="mt-2 text-xs leading-snug text-fg-2">{s.label}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Featured build */}
            <div id="work" className="orbit-glass orbit-feature mt-24 scroll-mt-28 overflow-hidden rounded-[2rem] p-6 md:mt-32 md:p-12" data-reveal>
              <div className="grid items-center gap-10 lg:grid-cols-[1.1fr_1fr]">
                <div>
                  <p className="orbit-chip w-fit">
                    <span className="h-1.5 w-1.5 rounded-full bg-accent" /> Built at InvenLogic
                  </p>
                  <h3 className="mt-5 text-[clamp(2.4rem,5vw,4.4rem)] font-semibold leading-none tracking-[-0.05em]">
                    <Grad>{erp.title}</Grad>
                  </h3>
                  <p className="mt-2 text-lg text-fg-2">{erp.subtitle}</p>
                  <ol className="mt-8 grid gap-x-8 sm:grid-cols-2">
                    {erp.features.map((f, i) => (
                      <li key={f.title} className="flex gap-4 border-t border-line py-4">
                        <span className="font-mono text-xs text-accent">0{i + 1}</span>
                        <span>
                          <span className="block text-sm font-semibold">{f.title}</span>
                          <span className="mt-1 block text-xs leading-relaxed text-fg-2">{f.text}</span>
                        </span>
                      </li>
                    ))}
                  </ol>
                </div>
                {/* Services orbiting the app */}
                <div className="orbit-diagram relative mx-auto aspect-square w-full max-w-[26rem]" aria-label={`${erp.services.length} services: ${erp.services.join(', ')}`} role="img">
                  <div className="orbit-diagram-ring r1" />
                  <div className="orbit-diagram-ring r2" />
                  <div className="absolute inset-0 grid place-items-center">
                    <div className="orbit-diagram-core">
                      <span className="text-xs text-fg-2">React 19 app</span>
                      <span className="text-lg font-semibold">{erp.title}</span>
                    </div>
                  </div>
                  <div className="orbit-diagram-spin absolute inset-0">
                    {erp.services.map((s, i) => {
                      const a = (i / erp.services.length) * Math.PI * 2
                      return (
                        <span key={s} className="orbit-diagram-node" style={{ left: `${50 + Math.cos(a) * 44}%`, top: `${50 + Math.sin(a) * 44}%` }}>
                          <span className="orbit-diagram-label">{s}</span>
                        </span>
                      )
                    })}
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* ================= SKILLS ================= */}
          <section id="skills" className="scroll-mt-24 py-24 md:py-32" aria-label="Skills">
            <div className="grid items-center gap-12 lg:grid-cols-[1fr_1.15fr]">
              <div>
                <Eyebrow n="02">Skills &amp; technologies</Eyebrow>
                <Heading>
                  The stack, <Grad>in orbit.</Grad>
                </Heading>
                <p className="mt-5 max-w-md text-fg-2">Hover a group to light up its tools in the sphere.</p>
                <ul className="mt-8 divide-y divide-line border-y border-line" onPointerLeave={() => setFocus(null)}>
                  {skills.map((g, i) => (
                    <li key={g.group}>
                      <button
                        onPointerEnter={() => setFocus(g.group)}
                        onFocus={() => setFocus(g.group)}
                        onBlur={() => setFocus(null)}
                        onClick={() => setFocus(focus === g.group ? null : g.group)}
                        className={`orbit-skill-row group flex w-full items-baseline gap-4 py-3.5 text-left transition-colors ${focus === g.group ? 'is-on' : ''}`}
                      >
                        <span className="font-mono text-xs text-fg-3">0{i + 1}</span>
                        <span className="flex-1 text-lg font-medium">{g.group}</span>
                        <span className="hidden max-w-[55%] truncate text-xs text-fg-3 sm:block">{g.items.slice(0, 4).join(' · ')}</span>
                        <span className="font-mono text-xs text-fg-3">{g.items.length}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
              <SkillSphere focus={focus} />
            </div>
          </section>
        </div>

        {/* ================= PROJECTS (pinned reel on desktop) ================= */}
        <section id="projects" className="scroll-mt-0 pt-16 md:pt-24" aria-label="Projects">
          <div className="orbit-reel lg:flex lg:h-screen lg:flex-col lg:justify-center lg:overflow-hidden lg:pt-16">
            <div className="mx-auto w-full max-w-[1400px] px-5 md:px-10">
              <div className="flex flex-wrap items-end justify-between gap-6">
                <div>
                  <Eyebrow n="03">Projects showcase</Eyebrow>
                  <Heading>
                    Things I’ve <Grad>shipped.</Grad>
                  </Heading>
                </div>
                <p className="hidden max-w-xs text-sm text-fg-2 lg:block">Keep scrolling — the reel moves sideways. {projects.length} projects, all real code.</p>
              </div>
            </div>
            <div className="orbit-reel-track mt-10 flex flex-col gap-6 px-5 md:px-10 lg:mt-12 lg:w-max lg:flex-row lg:gap-7 lg:pl-[max(2.5rem,calc((100vw-1400px)/2+2.5rem))] lg:pr-[10vw]">
              {projects.map((p, i) => (
                <article
                  key={p.title}
                  onPointerMove={(e) => tilt(e, 6)}
                  onPointerLeave={untilt}
                  className="orbit-card group relative flex flex-col overflow-hidden rounded-[1.75rem] lg:w-[min(34rem,40vw)]"
                >
                  <div className="relative aspect-[16/10] overflow-hidden">
                    <Art p={p} i={i} />
                    <div className="absolute inset-0 bg-gradient-to-t from-[var(--card)] via-transparent to-transparent" />
                    <span className="absolute left-4 top-4 font-mono text-xs text-white/80">
                      {String(i + 1).padStart(2, '0')} / {String(projects.length).padStart(2, '0')}
                    </span>
                    {p.live && <span className="orbit-live">● Live</span>}
                  </div>
                  <div className="relative flex flex-1 flex-col p-6 md:p-7">
                    <p className="text-xs font-medium uppercase tracking-[0.14em] text-accent">{p.kind}</p>
                    <h3 className="mt-2 text-[1.9rem] font-semibold leading-tight tracking-[-0.03em]">{p.title}</h3>
                    <p className="mt-3 text-sm leading-relaxed text-fg-2">{p.text}</p>
                    <div className="mt-5 flex flex-wrap gap-1.5">
                      {p.stack.slice(0, 6).map((t) => (
                        <span key={t} className="orbit-pill">
                          {t}
                        </span>
                      ))}
                    </div>
                    <div className="relative z-[2] mt-auto flex flex-wrap gap-5 pt-6 text-sm font-medium">
                      {p.live && (
                        <a href={p.live} target="_blank" rel="noreferrer" className="orbit-link text-accent">
                          {p.liveLabel ?? 'Live'} <ArrowUpRight width={14} height={14} />
                        </a>
                      )}
                      {p.href && (
                        <a href={p.href} target="_blank" rel="noreferrer" className="orbit-link text-fg-2 hover:text-fg">
                          <GitHub width={14} height={14} /> Source
                        </a>
                      )}
                      {!p.live && !p.href && <span className="text-fg-3">Company project · code is private</span>}
                    </div>
                  </div>
                  <span className="orbit-card-glow" aria-hidden />
                  {/* The whole card opens the project: live version first, else its source */}
                  {(p.live ?? p.href) && (
                    <a
                      href={p.live ?? p.href}
                      target="_blank"
                      rel="noreferrer"
                      className="absolute inset-0 z-[1] rounded-[inherit]"
                      aria-label={`Open ${p.title}${p.live ? ` — ${p.liveLabel ?? 'live'}` : ' source on GitHub'}`}
                    />
                  )}
                </article>
              ))}
            </div>
          </div>
        </section>

        <div className="mx-auto max-w-[1400px] px-5 md:px-10">
          {/* ================= EXPERIENCE ================= */}
          <section id="experience" className="scroll-mt-24 py-24 md:py-36" aria-label="Work experience">
            <div className="text-center">
              <Eyebrow n="04">Work experience</Eyebrow>
              <Heading>
                Where I’ve been <Grad>building.</Grad>
              </Heading>
            </div>
            <div className="orbit-timeline relative mt-16">
              <div className="orbit-line absolute bottom-0 left-4 top-0 w-px md:left-1/2" aria-hidden>
                <div className="orbit-line-fill h-full w-full origin-top" />
              </div>
              {experience.map((j, i) => (
                <article key={j.role} className={`relative pb-14 pl-12 md:w-1/2 md:pl-0 ${i % 2 ? 'md:ml-auto md:pl-14' : 'md:pr-14 md:text-right'}`} data-reveal>
                  <span className={`orbit-dot absolute top-2 left-[11px] ${i % 2 ? 'md:-left-[6px]' : 'md:left-auto md:-right-[6px]'}`} aria-hidden />
                  <p className="font-mono text-xs text-accent">{j.period}</p>
                  <h3 className="mt-2 text-2xl font-semibold tracking-[-0.03em]">{j.role}</h3>
                  <p className="mt-1 text-fg-2">
                    {j.company} · <span className="text-fg-3">{j.place}</span>
                  </p>
                  <div onPointerMove={(e) => tilt(e, 4)} onPointerLeave={untilt} className={`orbit-glass orbit-tilt mt-4 rounded-2xl p-5 text-left ${i % 2 ? '' : 'md:ml-auto'}`}>
                    <p className="text-sm text-fg">{j.summary}</p>
                    <ul className="mt-3 space-y-2 text-sm leading-relaxed text-fg-2">
                      {j.points.slice(0, i === 0 ? 4 : 2).map((pt) => (
                        <li key={pt} className="flex gap-2.5">
                          <span className="mt-[0.55rem] h-1 w-1 shrink-0 rounded-full bg-accent" />
                          {pt}
                        </li>
                      ))}
                    </ul>
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {j.stack.slice(0, 7).map((t) => (
                        <span key={t} className="orbit-pill">
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>

          {/* ================= EDUCATION ================= */}
          <section id="education" className="scroll-mt-24 py-16 md:py-24" aria-label="Education">
            <Eyebrow n="05">Education</Eyebrow>
            <Heading>
              Learning <Grad>path.</Grad>
            </Heading>
            <ol className="orbit-rail relative mt-14 grid gap-10 md:grid-cols-4 md:gap-6">
              {[...education].reverse().map((e, i) => (
                <li key={e.title} className="relative pl-8 md:pl-0 md:pt-10" data-reveal style={{ '--d': `${i * 90}ms` } as CSSProperties}>
                  <span className="orbit-rail-dot" aria-hidden />
                  <p className="font-mono text-xs text-accent">{e.period}</p>
                  <p className="mt-2 text-lg font-semibold leading-snug">{e.title}</p>
                  <p className="mt-1 text-sm text-fg-2">{e.place}</p>
                  {e.note && <p className="orbit-pill mt-3 w-fit">{e.note}</p>}
                </li>
              ))}
            </ol>
          </section>

          {/* ================= ACHIEVEMENTS ================= */}
          <section id="achievements" className="scroll-mt-24 py-16 md:py-24" aria-label="Achievements">
            <div className="grid gap-12 lg:grid-cols-[1.2fr_1fr]">
              <div>
                <Eyebrow n="06">Achievements</Eyebrow>
                <Heading>
                  Proof, not <Grad>promises.</Grad>
                </Heading>
                <div className="mt-10 grid gap-4 sm:grid-cols-2">
                  {ACHIEVEMENTS.map((a, i) => (
                    <div
                      key={a.label}
                      data-reveal
                      style={{ '--d': `${i * 80}ms` } as CSSProperties}
                      onPointerMove={(e) => tilt(e, 8)}
                      onPointerLeave={untilt}
                      className="orbit-glass orbit-tilt rounded-2xl p-6"
                    >
                      <p className="orbit-stat text-5xl font-semibold tracking-[-0.04em]">{a.value}</p>
                      <p className="mt-3 text-sm leading-relaxed text-fg-2">{a.label}</p>
                    </div>
                  ))}
                </div>
              </div>
              <div className="lg:pt-24">
                <p className="label mb-4">Certificates</p>
                <ul className="divide-y divide-line border-y border-line">
                  {certificates.map((c) => (
                    <li key={c.title}>
                      {c.href ? (
                        <a href={c.href} target="_blank" rel="noreferrer" className="orbit-cert group flex items-center justify-between gap-4 py-4">
                          <span>
                            <span className="block font-medium">{c.title}</span>
                            <span className="block text-xs text-fg-3">{c.issuer}</span>
                          </span>
                          <ArrowUpRight width={16} height={16} className="shrink-0 text-fg-3 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent" />
                        </a>
                      ) : (
                        <div className="flex items-center justify-between gap-4 py-4">
                          <span>
                            <span className="block font-medium">{c.title}</span>
                            <span className="block text-xs text-fg-3">{c.issuer}</span>
                          </span>
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          {/* ================= CONTACT ================= */}
          <section id="contact" className="relative scroll-mt-24 pb-32 pt-24 text-center md:pb-24 md:pt-36" aria-label="Contact">
            <div className="orbit-orb" aria-hidden />
            <div className="relative" data-reveal>
              <Eyebrow n="07">Contact</Eyebrow>
              <h2 className="mx-auto max-w-5xl text-[clamp(2.8rem,8vw,7rem)] font-semibold leading-[0.92] tracking-[-0.055em]">
                Let’s build <span className="orbit-grad-anim">what’s next.</span>
              </h2>
              <p className="mx-auto mt-7 max-w-xl text-lg text-fg-2">I’m looking for full-time Java / Spring Boot and Full Stack roles. Have a role, a project or a question?</p>
              <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
                <Button href={`mailto:${profile.email}`} icon={<ArrowUpRight width={16} height={16} />}>
                  Say hello
                </Button>
                <button onClick={copyEmail} className="orbit-glass inline-flex items-center gap-2 rounded-full px-5 py-3.5 text-sm text-fg-2 transition-colors hover:text-fg">
                  {profile.email} <Copy width={14} height={14} />
                </button>
              </div>
              <div className="mt-8 flex justify-center gap-2">
                {socials.map((s) => (
                  <a key={s.label} href={s.href} target="_blank" rel="noreferrer" aria-label={s.label} title={s.label} className="orbit-icon-btn">
                    <SocialIcon label={s.label} width={18} height={18} />
                  </a>
                ))}
              </div>
            </div>
            <footer className="relative mt-24 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-6 text-xs text-fg-3">
              <span>
                © {new Date().getFullYear()} {profile.name} · {profile.location}
              </span>
              <span className="font-mono">Ctrl K — command menu · Alt S — next style · Alt T — light / dark</span>
            </footer>
          </section>
        </div>
      </main>
    </div>
  )
}
