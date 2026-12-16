import { useRef, type PointerEvent, type ReactNode } from 'react'
import Button from '../components/Button'
import { ArrowUpRight, Copy, Download, GitHub, SocialIcon } from '../components/Icons'
import StylePicker from '../components/StylePicker'
import { certificates, education, erp, experience, marquee, nav, profile, projects, skills, socials, stats } from '../data/content'
import { copyEmail } from '../lib/actions'
import { finePointer } from '../lib/motion'
import { Art } from '../sections/Projects'
import { goTo, ThemeButton, useActiveSection, useClock, useReveal } from './shared'

/* Aurora style: the whole site as an Apple-style bento grid of glass tiles that tilt towards the pointer. */

const IDS = nav.map((n) => n.id)

function tilt(e: PointerEvent<HTMLElement>) {
  if (!finePointer()) return
  const el = e.currentTarget
  const r = el.getBoundingClientRect()
  el.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - 0.5) * 6}deg`)
  el.style.setProperty('--rx', `${-((e.clientY - r.top) / r.height - 0.5) * 6}deg`)
  el.style.setProperty('--mx', `${e.clientX - r.left}px`)
  el.style.setProperty('--my', `${e.clientY - r.top}px`)
}
function untilt(e: PointerEvent<HTMLElement>) {
  e.currentTarget.style.setProperty('--rx', '0deg')
  e.currentTarget.style.setProperty('--ry', '0deg')
}

function Tile({ id, className = '', children, delay = 0 }: { id?: string; className?: string; children: ReactNode; delay?: number }) {
  return (
    <div
      id={id}
      data-reveal
      style={{ '--d': `${delay * 70}ms` } as React.CSSProperties}
      onPointerMove={tilt}
      onPointerLeave={untilt}
      className={`bento-tile spot relative overflow-hidden rounded-[1.75rem] border border-line p-6 md:p-7 ${className}`}
    >
      {children}
    </div>
  )
}

function Kicker({ children }: { children: ReactNode }) {
  return <p className="label mb-4">{children}</p>
}

function SectionTitle({ id, kicker, title }: { id: string; kicker: string; title: ReactNode }) {
  return (
    <div id={id} className="scroll-mt-28 pb-6 pt-16 text-center md:pt-24" data-reveal>
      <p className="label mb-3">{kicker}</p>
      <h2 className="text-[clamp(2rem,4.5vw,3.6rem)] font-semibold leading-[1.05] tracking-[-0.04em]">{title}</h2>
    </div>
  )
}

const Grad = ({ children }: { children: ReactNode }) => <span className="aurora-text">{children}</span>

/** Projects alternate between wide and narrow tiles so the grid never looks like a plain list. */
const PROJECT_SPANS = ['lg:col-span-7', 'lg:col-span-5', 'lg:col-span-5', 'lg:col-span-7', 'lg:col-span-4', 'lg:col-span-4', 'lg:col-span-4']
const SKILL_SPANS = ['lg:col-span-5', 'lg:col-span-7', 'lg:col-span-4', 'lg:col-span-4', 'lg:col-span-4', 'lg:col-span-6', 'lg:col-span-6']

export default function BentoLayout() {
  const root = useRef<HTMLDivElement>(null)
  useReveal(root)
  const active = useActiveSection(IDS)
  const time = useClock()

  return (
    <div ref={root} className="bento">
      {/* Floating pill header */}
      <header className="fixed inset-x-0 top-4 z-[70] flex justify-center px-4">
        <div className="flex items-center gap-1 rounded-full border border-line bg-bg/60 p-1.5 shadow-[0_10px_40px_-15px_var(--glow)] backdrop-blur-2xl">
          <button onClick={() => goTo('about')} className="px-3 text-lg font-semibold tracking-tight" aria-label="Back to top">
            p<span className="text-accent">.</span>
          </button>
          <nav aria-label="Primary" className="hidden items-center lg:flex">
            {nav.map((n) => (
              <button
                key={n.id}
                onClick={() => goTo(n.id)}
                aria-current={active === n.id ? 'true' : undefined}
                className={`rounded-full px-3.5 py-2 text-[13px] transition-colors ${active === n.id ? 'bg-accent text-accent-ink' : 'text-fg-2 hover:text-fg'}`}
              >
                {n.label}
              </button>
            ))}
          </nav>
          <StylePicker className="!border-0 !bg-transparent" />
          <ThemeButton className="rounded-full !border-0" />
        </div>
      </header>

      <main id="main" className="mx-auto max-w-[1400px] px-4 pb-10 pt-24 md:px-6 md:pt-28">
        {/* ---------- Hero bento ---------- */}
        <section aria-label="Introduction" className="grid auto-rows-[minmax(8.5rem,auto)] grid-cols-1 gap-4 md:grid-cols-6 lg:grid-cols-12">
          <Tile id="about" className="scroll-mt-28 md:col-span-6 lg:col-span-7 lg:row-span-3">
            <div className="flex h-full flex-col justify-between gap-8">
              <div className="flex flex-wrap items-center gap-3">
                <span className="chip !text-fg">
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-75" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
                  </span>
                  Open to full-time roles
                </span>
                <span className="label">{profile.location}</span>
              </div>
              <div>
                <p className="mb-3 text-lg text-fg-2">Hi, I’m</p>
                <h1 className="text-[clamp(2.8rem,6.6vw,6.2rem)] font-semibold leading-[0.92] tracking-[-0.05em]">
                  {profile.first}
                  <br />
                  <Grad>Singh {profile.last}</Grad>
                </h1>
                <p className="mt-6 max-w-xl text-[15px] leading-relaxed text-fg-2 md:text-base">{profile.intro}</p>
              </div>
              <div className="flex flex-wrap gap-3">
                <Button href={profile.resume} target="_blank" rel="noreferrer" icon={<Download width={16} height={16} />}>
                  Resume
                </Button>
                <Button
                  variant="ghost"
                  href="#contact"
                  onClick={(e) => {
                    e.preventDefault()
                    goTo('contact')
                  }}
                  icon={<ArrowUpRight width={16} height={16} />}
                >
                  Let’s talk
                </Button>
              </div>
            </div>
          </Tile>

          <Tile className="min-h-[24rem] !p-0 md:col-span-3 md:min-h-0 lg:col-span-5 lg:row-span-2" delay={1}>
            <img src={profile.photo} alt={profile.name} className="absolute inset-0 h-full w-full object-cover object-[50%_28%] grayscale-[30%]" />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent p-5 pt-16 text-white">
              <p className="text-lg font-semibold">{profile.name}</p>
              <p className="text-sm text-white/75">{profile.role}</p>
            </div>
          </Tile>

          <Tile className="md:col-span-3 lg:col-span-2" delay={2}>
            <Kicker>Indore · IST</Kicker>
            <p className="text-4xl font-semibold tabular-nums tracking-tight">
              {time.hm}
              <span className="ml-1 text-lg text-fg-3">{time.s}</span>
            </p>
          </Tile>

          <Tile className="md:col-span-3 lg:col-span-3" delay={3}>
            <Kicker>Find me</Kicker>
            <div className="grid grid-cols-4 gap-2">
              {socials.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={s.label}
                  title={s.label}
                  className="grid aspect-square place-items-center rounded-2xl border border-line bg-bg/40 transition-colors hover:border-accent hover:text-accent"
                >
                  <SocialIcon label={s.label} width={18} height={18} />
                </a>
              ))}
            </div>
          </Tile>

          {stats.slice(0, 3).map((s, i) => (
            <Tile key={s.label} className="md:col-span-2 lg:col-span-4" delay={4 + i}>
              <p className="text-5xl font-semibold tracking-tight">
                <Grad>
                  {s.value}
                  {s.suffix}
                </Grad>
              </p>
              <p className="mt-3 text-sm text-fg-2">{s.label}</p>
            </Tile>
          ))}

          <Tile id="work" className="scroll-mt-28 md:col-span-6 lg:col-span-8 lg:row-span-2" delay={1}>
            <Kicker>Currently building</Kicker>
            <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">
              {erp.title} <span className="text-fg-2">— {erp.subtitle}</span>
            </h2>
            <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-fg-2">{erp.blurb}</p>
            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              {erp.features.slice(0, 3).map((f) => (
                <div key={f.title} className="rounded-2xl border border-line bg-bg/40 p-4">
                  <p className="text-sm font-semibold">{f.title}</p>
                  <p className="mt-1 text-xs leading-relaxed text-fg-2">{f.text}</p>
                </div>
              ))}
            </div>
            <div className="mt-5 flex flex-wrap gap-2">
              {erp.stack.map((t) => (
                <span key={t} className="chip">
                  {t}
                </span>
              ))}
            </div>
          </Tile>

          <Tile className="flex flex-col justify-between md:col-span-6 lg:col-span-4 lg:row-span-2" delay={2}>
            <div>
              <Kicker>Eleven services</Kicker>
              <div className="flex flex-wrap gap-2">
                {erp.services.map((s) => (
                  <span key={s} className="rounded-full bg-accent/10 px-3 py-1 font-mono text-xs text-fg-2">
                    {s}
                  </span>
                ))}
              </div>
            </div>
            <div className="bento-marquee mt-6 -mx-7 overflow-hidden" aria-hidden>
              <div className="flex w-max gap-6 whitespace-nowrap text-2xl font-semibold text-fg-3">
                {[...marquee, ...marquee].map((m, i) => (
                  <span key={i}>{m}</span>
                ))}
              </div>
            </div>
          </Tile>
        </section>

        {/* ---------- Projects ---------- */}
        <SectionTitle id="projects" kicker="Selected projects" title={<>Things I’ve <Grad>built</Grad></>} />
        <section className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-12">
          {projects.map((p, i) => (
            <Tile key={p.title} className={`group flex flex-col !p-0 ${PROJECT_SPANS[i] ?? 'lg:col-span-4'}`} delay={i % 3}>
              <div className="relative h-56 overflow-hidden md:h-64">
                <Art p={p} i={i} />
                <span className="chip absolute left-4 top-4 !border-white/20 !bg-black/40 !text-white backdrop-blur">{p.kind}</span>
              </div>
              <div className="flex flex-1 flex-col p-6">
                <div className="flex items-baseline justify-between gap-4">
                  <h3 className="text-2xl font-semibold tracking-tight">{p.title}</h3>
                  <span className="font-mono text-xs text-fg-3">{p.year}</span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-fg-2">{p.text}</p>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {p.stack.slice(0, 5).map((t) => (
                    <span key={t} className="chip !text-[0.68rem]">
                      {t}
                    </span>
                  ))}
                </div>
                <div className="mt-auto flex flex-wrap gap-4 pt-5 text-sm font-medium">
                  {p.live && (
                    <a href={p.live} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-accent hover:underline">
                      {p.liveLabel ?? 'Live'} <ArrowUpRight width={14} height={14} />
                    </a>
                  )}
                  {p.href && (
                    <a href={p.href} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-fg-2 hover:text-fg">
                      <GitHub width={14} height={14} /> Source
                    </a>
                  )}
                </div>
              </div>
            </Tile>
          ))}
        </section>

        {/* ---------- Experience ---------- */}
        <SectionTitle id="experience" kicker="Experience" title={<>Where I’ve been <Grad>shipping</Grad></>} />
        <section className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-12">
          {experience.map((j, i) => (
            <Tile key={j.role} className={i === 0 ? 'md:col-span-2 lg:col-span-12' : 'lg:col-span-4'} delay={i}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="text-xl font-semibold tracking-tight md:text-2xl">{j.role}</h3>
                  <p className="mt-1 text-accent">{j.company}</p>
                </div>
                <div className="text-right">
                  <p className="font-mono text-xs text-fg-2">{j.period}</p>
                  {j.current && <span className="chip mt-2 !border-accent/50 !text-accent">Current</span>}
                </div>
              </div>
              <p className="mt-3 text-sm text-fg-2">{j.summary}</p>
              <ul className={`mt-4 grid gap-2 text-sm leading-relaxed text-fg-2 ${i === 0 ? 'md:grid-cols-2' : ''}`}>
                {j.points.slice(0, i === 0 ? 6 : 2).map((pt) => (
                  <li key={pt} className="flex gap-2">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                    {pt}
                  </li>
                ))}
              </ul>
            </Tile>
          ))}
        </section>

        {/* ---------- Skills ---------- */}
        <SectionTitle id="skills" kicker="Stack" title={<>The tools I <Grad>reach for</Grad></>} />
        <section className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-12">
          {skills.map((s, i) => (
            <Tile key={s.group} className={SKILL_SPANS[i] ?? 'lg:col-span-4'} delay={i % 4}>
              <div className="flex items-baseline justify-between">
                <h3 className="text-xl font-semibold">{s.group}</h3>
                <span className="font-mono text-xs text-fg-3">0{i + 1}</span>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {s.items.map((t) => (
                  <span key={t} className="chip">
                    {t}
                  </span>
                ))}
              </div>
            </Tile>
          ))}
          <Tile className="lg:col-span-7" delay={1}>
            <Kicker>Education</Kicker>
            <ul className="divide-y divide-line">
              {education.map((e) => (
                <li key={e.title} className="flex flex-wrap items-baseline justify-between gap-2 py-3">
                  <div>
                    <p className="font-medium">{e.title}</p>
                    <p className="text-sm text-fg-2">{e.place}</p>
                  </div>
                  <p className="font-mono text-xs text-fg-3">
                    {e.period}
                    {e.note && <span className="ml-2 text-accent">{e.note}</span>}
                  </p>
                </li>
              ))}
            </ul>
          </Tile>
          <Tile className="lg:col-span-5" delay={2}>
            <Kicker>Certificates</Kicker>
            <ul className="grid gap-2">
              {certificates.map((c) => (
                <li key={c.title}>
                  {c.href ? (
                    <a href={c.href} target="_blank" rel="noreferrer" className="group/c flex items-center justify-between gap-3 rounded-2xl border border-line bg-bg/40 px-4 py-3 hover:border-accent">
                      <span className="text-sm font-medium">{c.title}</span>
                      <span className="flex items-center gap-1 font-mono text-[0.68rem] text-fg-3 group-hover/c:text-accent">
                        {c.issuer} <ArrowUpRight width={12} height={12} />
                      </span>
                    </a>
                  ) : (
                    <div className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-bg/40 px-4 py-3">
                      <span className="text-sm font-medium">{c.title}</span>
                      <span className="font-mono text-[0.68rem] text-fg-3">{c.issuer}</span>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </Tile>
        </section>

        {/* ---------- Contact ---------- */}
        <section id="contact" className="scroll-mt-28 pt-16 md:pt-24">
          <Tile className="aurora-border text-center !py-16 md:!py-24">
            <p className="label mb-4">Contact</p>
            <h2 className="mx-auto max-w-4xl text-[clamp(2.4rem,6vw,5.5rem)] font-semibold leading-[0.95] tracking-[-0.05em]">
              Let’s build <Grad>something good.</Grad>
            </h2>
            <p className="mx-auto mt-6 max-w-xl text-fg-2">I’m looking for full-time Java / Spring Boot and Full Stack roles. Have a role, a project or a question?</p>
            <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
              <Button href={`mailto:${profile.email}`} icon={<ArrowUpRight width={16} height={16} />}>
                Say hello
              </Button>
              <button onClick={copyEmail} className="inline-flex items-center gap-2 rounded-full border border-line-2 px-5 py-3.5 text-sm text-fg-2 transition-colors hover:text-fg">
                {profile.email} <Copy width={14} height={14} />
              </button>
            </div>
          </Tile>
        </section>

        <footer className="flex flex-wrap items-center justify-between gap-4 px-2 pt-10 font-mono text-xs text-fg-3">
          <span>© {new Date().getFullYear()} {profile.name}</span>
          <span>Ctrl K — command menu · Alt S — next style · Alt T — light / dark</span>
        </footer>
      </main>
    </div>
  )
}
