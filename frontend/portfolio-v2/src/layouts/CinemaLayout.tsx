import { useEffect, useRef, type ReactNode } from 'react'
import Button from '../components/Button'
import { ArrowUpRight, Copy, Download, GitHub, SocialIcon } from '../components/Icons'
import StylePicker from '../components/StylePicker'
import { certificates, education, erp, experience, marquee, nav, profile, projects, skills, socials, stats, statement } from '../data/content'
import { copyEmail } from '../lib/actions'
import { gsap, reducedMotion, useGSAP } from '../lib/motion'
import { Art } from '../sections/Projects'
import { goTo, ThemeButton, useActiveSection, useClock, useReveal } from './shared'

/*
 * Cinema style: the site as a film. Letterbox bars with a timecode, an opening title sequence,
 * acts instead of sections, projects as posters, skills as end credits and a post-credits contact scene.
 */

const IDS = nav.map((n) => n.id)
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI']
const SCENES: Record<string, string> = {
  about: 'Act I — The Engineer',
  work: 'Act II — The Blockbuster',
  experience: 'Act III — Filmography',
  projects: 'Now Showing',
  skills: 'Cast & Crew',
  contact: 'Post-credits scene',
}
/** The page plays like a 1 h 42 min film: scroll position becomes a timecode. */
const RUNTIME = 102 * 60
const pad = (n: number) => String(Math.floor(n)).padStart(2, '0')
const timecode = (s: number) => `${pad(s / 3600)}:${pad((s / 60) % 60)}:${pad(s % 60)}:${pad((s % 1) * 24)}`

/* ------------------------------------------------------------------ */

function Letterbox() {
  const active = useActiveSection(IDS)
  const tc = useRef<HTMLSpanElement>(null)
  const bar = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    let raf = 0
    const update = () => {
      raf = 0
      const max = document.documentElement.scrollHeight - innerHeight
      const p = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0
      if (tc.current) tc.current.textContent = timecode(p * RUNTIME)
      if (bar.current) bar.current.style.transform = `scaleX(${p})`
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    update()
    addEventListener('scroll', onScroll, { passive: true })
    addEventListener('resize', onScroll)
    return () => {
      removeEventListener('scroll', onScroll)
      removeEventListener('resize', onScroll)
      cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <>
      <header className="cine-bar fixed inset-x-0 top-0 z-[70] flex h-14 items-center justify-between gap-4 px-4 md:px-8">
        <button onClick={() => goTo('about')} className="cine-logo shrink-0 text-left leading-none" aria-label="Back to the start">
          <span className="font-display block text-[1.35rem] tracking-[0.08em]">
            PSR <span className="text-accent">✦</span> PICTURES
          </span>
        </button>
        <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
          {nav.map((n, i) => (
            <button
              key={n.id}
              onClick={() => goTo(n.id)}
              aria-current={active === n.id ? 'true' : undefined}
              className={`cine-nav px-3 py-2 text-[12px] uppercase tracking-[0.18em] transition-colors ${active === n.id ? 'text-accent' : 'text-fg-2 hover:text-fg'}`}
            >
              <span className="mr-1.5 font-mono text-[10px] text-accent/70">{ROMAN[i]}</span>
              {n.label}
            </button>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <StylePicker className="!border-0 !bg-transparent" />
          <ThemeButton className="rounded-full !border-0 !bg-transparent" />
        </div>
      </header>

      <footer className="cine-bar fixed inset-x-0 bottom-0 z-[70] flex h-11 items-center gap-4 px-4 font-mono text-[11px] uppercase tracking-[0.16em] md:px-8" aria-hidden>
        <span className="flex items-center gap-2 text-fg">
          <span className="cine-rec h-2 w-2 rounded-full bg-[#ff3b30]" />
          Rec
        </span>
        <span className="hidden truncate text-fg-2 sm:inline">{SCENES[active]}</span>
        <span className="relative mx-2 h-px flex-1 bg-fg/15">
          <span ref={bar} className="absolute inset-0 origin-left bg-accent" style={{ transform: 'scaleX(0)' }} />
        </span>
        <span className="tabular-nums text-fg">
          <span ref={tc}>00:00:00:00</span>
          <span className="hidden text-fg-3 md:inline"> / {timecode(RUNTIME)}</span>
        </span>
      </footer>
    </>
  )
}

/** Chapter card that opens every act. */
function Act({ id, n, kicker, title, sub }: { id: string; n: string; kicker: string; title: ReactNode; sub?: ReactNode }) {
  return (
    <header id={id} className="cine-act scroll-mt-20 pb-12 pt-28 md:pb-16 md:pt-40" data-reveal>
      <div className="flex items-center gap-4">
        <span className="font-serif text-2xl italic text-accent">{n}</span>
        <span className="h-px w-12 bg-accent/60" />
        <span className="label !text-fg-2">{kicker}</span>
      </div>
      <h2 className="font-display mt-5 text-[clamp(3.6rem,10vw,9.5rem)] leading-[0.82] tracking-[0.01em]">{title}</h2>
      {sub && <p className="mt-6 max-w-2xl text-lg leading-relaxed text-fg-2">{sub}</p>}
    </header>
  )
}

/** A strip of 35 mm film running across the screen, with the tech stack printed on it. */
function FilmStrip({ reverse = false }: { reverse?: boolean }) {
  const items = [...marquee, ...marquee]
  return (
    <div className={`film-strip ${reverse ? 'is-reverse' : ''}`} aria-hidden>
      <div className="film-strip-track">
        {items.map((m, i) => (
          <span key={i} className="film-frame">
            <span className="font-display text-2xl tracking-[0.06em] md:text-3xl">{m}</span>
          </span>
        ))}
      </div>
    </div>
  )
}

/** Laurel branches for the awards. */
function Laurel({ flip = false }: { flip?: boolean }) {
  const leaves = Array.from({ length: 7 }, (_, i) => {
    const t = i / 6
    const a = (-70 + t * 140) * (Math.PI / 180)
    const x = 28 - Math.cos(a) * 22
    const y = 32 + Math.sin(a) * 26
    return <ellipse key={i} cx={x} cy={y} rx="6.5" ry="2.6" transform={`rotate(${-60 + t * 120} ${x} ${y})`} />
  })
  return (
    <svg viewBox="0 0 40 64" className={`h-14 w-9 shrink-0 fill-accent/80 ${flip ? '-scale-x-100' : ''}`} aria-hidden>
      <path d="M30 4 C 4 18, 4 46, 30 60" className="fill-none stroke-accent/70" strokeWidth="1.2" />
      {leaves}
    </svg>
  )
}

/* ------------------------------------------------------------------ */

export default function CinemaLayout({ ready = true }: { ready?: boolean }) {
  const root = useRef<HTMLDivElement>(null)
  useReveal(root)
  const time = useClock()
  const lead = projects[0]
  const billing = ['Java 21', 'Spring Boot 4', 'Microservices']
  const featuring = ['React 19', 'TypeScript', 'PostgreSQL', 'Docker', 'Jenkins']

  // Camera moves: the hero still drifts in as you scroll away; posters rise at different speeds.
  useGSAP(
    () => {
      if (reducedMotion()) return
      gsap.to('.cine-hero-cam', {
        scale: 1.16,
        yPercent: 6,
        ease: 'none',
        scrollTrigger: { trigger: '.cine-hero', start: 'top top', end: 'bottom top', scrub: true },
      })
      gsap.to('.cine-hero-copy', {
        yPercent: -18,
        opacity: 0.15,
        ease: 'none',
        scrollTrigger: { trigger: '.cine-hero', start: 'top top', end: 'bottom top', scrub: true },
      })
      gsap.utils.toArray<HTMLElement>('.cine-poster-wrap').forEach((el, i) => {
        gsap.fromTo(
          el,
          { y: 40 + (i % 3) * 30 },
          { y: -20 - (i % 3) * 20, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } },
        )
      })
    },
    { scope: root },
  )

  return (
    <div ref={root} className="cinema">
      <Letterbox />

      <main id="main">
        {/* ================= OPENING TITLES ================= */}
        <section className={`cine-hero relative flex min-h-[100svh] items-end overflow-hidden ${ready ? 'is-playing' : ''}`} aria-label="Introduction">
          <div className="cine-hero-still absolute inset-0 md:left-[38%]" aria-hidden>
            <div className="cine-hero-cam absolute inset-0">
              <img src={profile.photo} alt="" className="h-full w-full object-cover object-[50%_25%]" />
            </div>
            <div className="cine-grade absolute inset-0" />
          </div>
          <div className="cine-flare" aria-hidden />

          <div className="cine-hero-copy relative w-full px-5 pb-24 pt-28 md:px-12 md:pb-28 lg:px-20">
            <p className="cine-in label !text-fg-2" style={{ '--t': '0.2s' } as React.CSSProperties}>
              <span className="text-accent">PSR Pictures</span> presents
            </p>
            <p className="cine-in mt-3 font-serif text-xl italic text-fg-2 md:text-2xl" style={{ '--t': '0.7s' } as React.CSSProperties}>
              a Java &amp; Spring Boot production
            </p>

            <h1 className="font-display mt-6 leading-[0.8]">
              <span className="cine-title block text-[clamp(4.2rem,13.5vw,13rem)]" style={{ '--t': '1s' } as React.CSSProperties}>
                {profile.first}
              </span>
              <span className="cine-title block text-[clamp(3rem,9.6vw,9.4rem)] text-accent" style={{ '--t': '1.35s' } as React.CSSProperties}>
                Singh {profile.last}
              </span>
            </h1>

            <p className="cine-in mt-6 max-w-xl font-serif text-2xl italic leading-snug md:text-3xl" style={{ '--t': '2.1s' } as React.CSSProperties}>
              “{statement}”
            </p>

            {/* Billing block, as on a film poster */}
            <div className="cine-in cine-billing mt-8 max-w-2xl" style={{ '--t': '2.5s' } as React.CSSProperties}>
              <p>
                <small>Starring</small> {billing.join(' · ')} <small>with</small> {featuring.join(' · ')} <small>and introducing</small> Claude Code
              </p>
              <p>
                <small>Written &amp; directed by</small> {profile.name} <small>·</small> {profile.role} <small>·</small> Filmed at InvenLogic, {profile.location}
              </p>
            </div>

            <div className="cine-in mt-9 flex flex-wrap items-center gap-3" style={{ '--t': '2.8s' } as React.CSSProperties}>
              <Button
                href="#work"
                onClick={(e) => {
                  e.preventDefault()
                  goTo('work')
                }}
                icon={<span className="text-xs">▶</span>}
              >
                Play the feature
              </Button>
              <Button variant="ghost" href={profile.resume} target="_blank" rel="noreferrer" icon={<Download width={16} height={16} />}>
                Resume
              </Button>
              <span className="chip ml-1 !text-fg">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
                </span>
                Open to full-time roles
              </span>
            </div>
          </div>
        </section>

        <FilmStrip />

        <div className="mx-auto max-w-[1320px] px-5 md:px-10">
          {/* ================= ACT I ================= */}
          <Act id="about" n="Act I" kicker="Who he is" title={<>The Engineer</>} sub={profile.intro} />
          <section className="grid gap-px overflow-hidden border border-line bg-line sm:grid-cols-2 lg:grid-cols-3" aria-label="Numbers">
            {stats.map((s, i) => (
              <div key={s.label} data-reveal style={{ '--d': `${i * 80}ms` } as React.CSSProperties} className="cine-stat bg-bg p-7 md:p-9">
                <p className="font-display text-[clamp(3.4rem,6vw,5.2rem)] leading-none text-accent">
                  {s.value}
                  {s.suffix}
                </p>
                <p className="mt-3 text-[11px] uppercase tracking-[0.2em] text-fg-2">{s.label}</p>
              </div>
            ))}
          </section>

          {/* ================= ACT II ================= */}
          <Act
            id="work"
            n="Act II"
            kicker="Built at InvenLogic"
            title={<>The Blockbuster</>}
            sub={
              <>
                <span className="text-fg">{erp.title}</span> — {erp.subtitle}. {erp.blurb}
              </>
            }
          />
          <section aria-label={erp.title}>
            <div className="cine-scope relative overflow-hidden" data-reveal>
              <Art p={lead} i={0} big />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-black/10" />
              <div className="absolute inset-0 flex flex-col justify-between p-6 text-white md:p-10">
                <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.2em] text-white/70">
                  <span>Reel 01 · Cinemascope 2.39 : 1</span>
                  <span>{lead.year}</span>
                </div>
                <div>
                  <p className="font-serif text-xl italic text-white/80 md:text-2xl">One app. Eleven services. Zero lost features.</p>
                  <h3 className="font-display mt-2 text-[clamp(3.6rem,11vw,10rem)] leading-[0.82] tracking-[0.03em]">{erp.title}</h3>
                </div>
              </div>
            </div>

            <div className="mt-px grid gap-px border border-line bg-line md:grid-cols-2 lg:grid-cols-3">
              {erp.features.map((f, i) => (
                <div key={f.title} data-reveal style={{ '--d': `${i * 70}ms` } as React.CSSProperties} className="bg-bg p-6 md:p-7">
                  <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-accent">Scene {pad(i + 1)}</p>
                  <p className="font-display mt-2 text-3xl tracking-[0.02em]">{f.title}</p>
                  <p className="mt-2 text-sm leading-relaxed text-fg-2">{f.text}</p>
                </div>
              ))}
            </div>

            <div className="mt-12 grid gap-10 md:grid-cols-[1fr_1.4fr]" data-reveal>
              <div>
                <p className="label mb-4">The ensemble · {erp.services.length} services</p>
                <ul className="columns-2 gap-8 font-mono text-sm text-fg-2">
                  {erp.services.map((s) => (
                    <li key={s} className="border-b border-line py-2">
                      <span className="text-accent">▸</span> {s}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="label mb-4">What I shot</p>
                <ul className="space-y-3 text-[15px] leading-relaxed text-fg-2">
                  {lead.details.map((d) => (
                    <li key={d} className="flex gap-3">
                      <span className="mt-2.5 h-px w-5 shrink-0 bg-accent" />
                      {d}
                    </li>
                  ))}
                </ul>
                <div className="mt-6 flex flex-wrap gap-2">
                  {lead.stack.map((t) => (
                    <span key={t} className="chip">
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* ================= ACT III ================= */}
          <Act id="experience" n="Act III" kicker="Experience" title={<>Filmography</>} />
          <section aria-label="Experience" className="border-t border-line">
            {experience.map((j, i) => (
              <article key={j.role} data-reveal className="cine-row grid gap-4 border-b border-line py-8 md:grid-cols-[11rem_1fr_1.3fr] md:gap-10 md:py-10">
                <div className="font-mono text-xs uppercase tracking-[0.16em] text-fg-3">
                  {j.period}
                  {j.current && <span className="mt-3 block w-fit border border-accent px-2 py-1 text-accent">Now filming</span>}
                </div>
                <div>
                  <h3 className="font-display text-[clamp(2rem,3.4vw,2.9rem)] leading-[0.95] tracking-[0.01em]">{j.role}</h3>
                  <p className="mt-2 font-serif text-xl italic text-accent">{j.company}</p>
                  <p className="mt-1 text-xs uppercase tracking-[0.16em] text-fg-3">{j.place}</p>
                </div>
                <div className="text-[15px] leading-relaxed text-fg-2">
                  <p className="text-fg">{j.summary}</p>
                  <ul className="mt-3 space-y-2">
                    {j.points.slice(0, i === 0 ? 6 : 2).map((pt) => (
                      <li key={pt} className="flex gap-3">
                        <span className="mt-2.5 h-px w-4 shrink-0 bg-accent/70" />
                        {pt}
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}
          </section>

          {/* ================= NOW SHOWING ================= */}
          <Act id="projects" n="Feature presentations" kicker="Projects" title={<>Now Showing</>} sub="Every one of these is real, shipped code — several you can play with right now." />
          <section className="grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-3" aria-label="Projects">
            {projects.map((p, i) => (
              <article key={p.title} className="cine-poster-wrap">
                <div className="cine-poster group relative aspect-[3/4] overflow-hidden" data-reveal>
                  <Art p={p} i={i} />
                  <div className="cine-poster-grade absolute inset-0" />
                  <div className="absolute inset-0 flex flex-col justify-between p-5 text-white">
                    <div className="flex items-start justify-between font-mono text-[10px] uppercase tracking-[0.22em] text-white/75">
                      <span>PSR Pictures</span>
                      <span>{p.year}</span>
                    </div>
                    <div className="text-center">
                      <p className="font-serif text-lg italic text-white/85">{p.kind}</p>
                      <h3 className="font-display mt-1 text-[clamp(2.6rem,4.4vw,3.7rem)] leading-[0.85] tracking-[0.04em]">{p.title}</h3>
                      <p className="cine-mini-billing mt-3">
                        <small>Starring</small> {p.stack.slice(0, 4).join(' · ')}
                      </p>
                    </div>
                  </div>
                  {p.live && <span className="cine-ribbon">Now playing</span>}
                  <span className="cine-sheen" aria-hidden />
                  {/* The whole poster opens the project: live version first, else its source */}
                  {(p.live ?? p.href) && (
                    <a
                      href={p.live ?? p.href}
                      target="_blank"
                      rel="noreferrer"
                      className="absolute inset-0 z-10"
                      aria-label={`Open ${p.title}${p.live ? ` — ${p.liveLabel ?? 'live'}` : ' source on GitHub'}`}
                    />
                  )}
                </div>
                <p className="mt-5 text-sm leading-relaxed text-fg-2">{p.text}</p>
                <div className="mt-4 flex flex-wrap gap-5 text-sm font-medium">
                  {p.live && (
                    <a href={p.live} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-accent hover:underline">
                      ▶ {p.liveLabel ?? 'Live'}
                    </a>
                  )}
                  {p.href && (
                    <a href={p.href} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-fg-2 hover:text-fg">
                      <GitHub width={14} height={14} /> Source
                    </a>
                  )}
                  {!p.live && !p.href && <span className="text-fg-3">Company project · code is private</span>}
                </div>
              </article>
            ))}
          </section>
        </div>

        <div className="mt-28">
          <FilmStrip reverse />
        </div>

        <div className="mx-auto max-w-[1320px] px-5 md:px-10">
          {/* ================= CAST & CREW ================= */}
          <Act id="skills" n="Credits" kicker="Stack" title={<>Cast &amp; Crew</>} />
          <section aria-label="Skills" className="mx-auto max-w-4xl">
            {skills.map((s) => (
              <div key={s.group} data-reveal className="grid grid-cols-1 gap-2 py-4 text-center md:grid-cols-[1fr_1.6fr] md:gap-10 md:text-left">
                <p className="text-[11px] uppercase tracking-[0.28em] text-accent md:pt-1.5 md:text-right">{s.group}</p>
                <p className="text-lg font-medium leading-relaxed md:text-xl">
                  {s.items.map((t, k) => (
                    <span key={t} className="inline-block whitespace-nowrap">
                      {k > 0 && <span className="mx-2 text-fg-3">·</span>}
                      {t}
                    </span>
                  ))}
                </p>
              </div>
            ))}
          </section>

          {/* Origin story + awards */}
          <section className="mt-24 grid gap-14 lg:grid-cols-[1fr_1.15fr]">
            <div data-reveal>
              <p className="label mb-2">Origin story</p>
              <h3 className="font-display text-5xl tracking-[0.02em]">Education</h3>
              <ol className="mt-6 border-l border-line">
                {education.map((e) => (
                  <li key={e.title} className="relative py-4 pl-7">
                    <span className="absolute -left-[5px] top-6 h-2.5 w-2.5 rounded-full border border-accent bg-bg" />
                    <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-fg-3">{e.period}</p>
                    <p className="mt-1 text-lg font-medium">{e.title}</p>
                    <p className="text-sm text-fg-2">{e.place}</p>
                    {e.note && <p className="mt-1 font-serif text-base italic text-accent">{e.note}</p>}
                  </li>
                ))}
              </ol>
            </div>
            <div data-reveal style={{ '--d': '120ms' } as React.CSSProperties}>
              <p className="label mb-2">Official selection</p>
              <h3 className="font-display text-5xl tracking-[0.02em]">Awards &amp; Honours</h3>
              <ul className="mt-6 grid gap-4 sm:grid-cols-2">
                {certificates.map((c) => {
                  const body = (
                    <>
                      <Laurel />
                      <span className="min-w-0 flex-1 text-center">
                        <span className="block text-[10px] uppercase tracking-[0.24em] text-accent">{c.issuer}</span>
                        <span className="mt-1 block font-serif text-lg italic leading-tight">{c.title}</span>
                      </span>
                      <Laurel flip />
                    </>
                  )
                  return (
                    <li key={c.title}>
                      {c.href ? (
                        <a href={c.href} target="_blank" rel="noreferrer" className="cine-award flex items-center gap-2 border border-line px-3 py-4 transition-colors hover:border-accent">
                          {body}
                        </a>
                      ) : (
                        <div className="cine-award flex items-center gap-2 border border-line px-3 py-4">{body}</div>
                      )}
                    </li>
                  )
                })}
              </ul>
            </div>
          </section>

          {/* ================= POST-CREDITS ================= */}
          <section id="contact" className="scroll-mt-20 pb-36 pt-36 text-center md:pt-48" aria-label="Contact">
            <div data-reveal>
              <p className="label !text-fg-2">
                <span className="text-accent">●</span> Post-credits scene
              </p>
              <p className="font-display mt-8 text-[clamp(1.6rem,3vw,2.4rem)] tracking-[0.3em] text-fg-3">The end?</p>
              <h2 className="font-display mt-2 text-[clamp(3.8rem,11vw,10.5rem)] leading-[0.82]">
                Let’s make <span className="text-accent">the sequel.</span>
              </h2>
              <p className="mx-auto mt-8 max-w-xl text-lg text-fg-2">I’m looking for full-time Java / Spring Boot and Full Stack roles. Have a role, a project or a question?</p>
              <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
                <Button href={`mailto:${profile.email}`} icon={<ArrowUpRight width={16} height={16} />}>
                  Say hello
                </Button>
                <button onClick={copyEmail} className="inline-flex items-center gap-2 rounded-full border border-line-2 px-5 py-3.5 text-sm text-fg-2 transition-colors hover:text-fg">
                  {profile.email} <Copy width={14} height={14} />
                </button>
              </div>
              <div className="mt-10 flex justify-center gap-3">
                {socials.map((s) => (
                  <a
                    key={s.label}
                    href={s.href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={s.label}
                    title={s.label}
                    className="grid h-12 w-12 place-items-center rounded-full border border-line transition-colors hover:border-accent hover:text-accent"
                  >
                    <SocialIcon label={s.label} width={18} height={18} />
                  </a>
                ))}
              </div>
            </div>

            <div className="mt-24 space-y-1 font-mono text-[11px] uppercase tracking-[0.2em] text-fg-3">
              <p>
                © {new Date().getFullYear()} PSR Pictures · {profile.location} · {time.hm} IST
              </p>
              <p>No microservices were harmed in the making of this portfolio.</p>
              <p className="pt-2 normal-case tracking-[0.08em]">Ctrl K — command menu · Alt S — next style · Alt T — light / dark</p>
            </div>
          </section>
        </div>
      </main>
    </div>
  )
}
