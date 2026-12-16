import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowUpRight, Copy, Download, GitHub, SocialIcon } from '../components/Icons'
import StylePicker from '../components/StylePicker'
import { certificates, education, erp, experience, nav, profile, projects, skills, socials, statement, stats } from '../data/content'
import { copyEmail } from '../lib/actions'
import { reducedMotion } from '../lib/motion'
import { Art } from '../sections/Projects'
import { goTo, ThemeButton, useActiveSection, useClock, useReveal } from './shared'

/*
 * Terminal style: a split layout. The left column (name, prompt, section index, links) stays put while the right
 * column scrolls; hovering a row in a list dims the others. Everything reads like a shell session.
 */

const IDS = nav.map((n) => n.id)

/** Types the text out once, character by character. */
function Typed({ text, speed = 38 }: { text: string; speed?: number }) {
  const [n, setN] = useState(() => (reducedMotion() ? text.length : 0))
  useEffect(() => {
    if (n >= text.length) return
    const t = setTimeout(() => setN((v) => v + 1), speed)
    return () => clearTimeout(t)
  }, [n, text, speed])
  return (
    <>
      {text.slice(0, n)}
      <span className="term-caret" aria-hidden>
        █
      </span>
    </>
  )
}

function Section({ id, cmd, children }: { id: string; cmd: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-16 py-16 first:pt-0 md:py-20" aria-label={id}>
      <p data-reveal className="sticky top-0 z-10 -mx-4 mb-8 bg-bg/85 px-4 py-3 font-mono text-sm backdrop-blur lg:static lg:mx-0 lg:bg-transparent lg:px-0 lg:py-0 lg:backdrop-blur-0">
        <span className="text-fg-3">~/pushpendra</span> <span className="text-accent">$</span> {cmd}
      </p>
      {children}
    </section>
  )
}

function Window({ title, children, className = '' }: { title: string; children: ReactNode; className?: string }) {
  return (
    <div data-reveal className={`term-window border border-line-2 bg-bg-2 ${className}`}>
      <div className="flex items-center gap-2 border-b border-line-2 px-4 py-2.5">
        <span className="h-2.5 w-2.5 bg-[#ff5f56]" />
        <span className="h-2.5 w-2.5 bg-[#ffbd2e]" />
        <span className="h-2.5 w-2.5 bg-[#27c93f]" />
        <span className="ml-3 truncate font-mono text-xs text-fg-3">{title}</span>
      </div>
      <div className="p-5 md:p-6">{children}</div>
    </div>
  )
}

const Tags = ({ items }: { items: string[] }) => (
  <div className="mt-4 flex flex-wrap gap-x-1 gap-y-2">
    {items.map((t) => (
      <span key={t} className="chip !text-[0.68rem] !text-accent">
        {t}
      </span>
    ))}
  </div>
)

export default function SplitLayout() {
  const root = useRef<HTMLDivElement>(null)
  useReveal(root)
  const active = useActiveSection(IDS)
  const time = useClock()

  return (
    <div ref={root} className="split mx-auto max-w-screen-xl px-4 font-mono md:px-10 lg:flex lg:justify-between lg:gap-16 lg:px-16">
      {/* ---------- Fixed left column ---------- */}
      <header className="pt-16 lg:sticky lg:top-0 lg:flex lg:max-h-screen lg:w-[44%] lg:flex-col lg:justify-between lg:py-20">
        <div>
          <p className="text-sm text-fg-3">
            ~/pushpendra <span className="text-accent">$</span> whoami
          </p>
          <h1 className="mt-4 text-[clamp(2.4rem,5vw,3.6rem)] font-bold leading-[1] tracking-[-0.06em]">
            {profile.first}
            <br />
            <span className="text-accent">Singh {profile.last}</span>
          </h1>
          <p className="mt-5 text-lg text-fg">
            <Typed text={profile.role} />
          </p>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-fg-2">{profile.intro}</p>

          <nav aria-label="Sections" className="mt-12 hidden lg:block">
            <ul className="space-y-1">
              {nav.map((n, i) => {
                const on = active === n.id
                return (
                  <li key={n.id}>
                    <button onClick={() => goTo(n.id)} aria-current={on ? 'true' : undefined} className="group flex items-center gap-4 py-2 text-xs uppercase tracking-[0.2em]">
                      <span className="text-fg-3">0{i + 1}</span>
                      <span className={`h-px transition-all duration-300 ${on ? 'w-16 bg-accent' : 'w-8 bg-fg-3 group-hover:w-16 group-hover:bg-fg'}`} />
                      <span className={on ? 'text-accent' : 'text-fg-2 group-hover:text-fg'}>{n.label}</span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </nav>
        </div>

        <div className="mt-10 space-y-6">
          <div className="flex flex-wrap items-center gap-3">
            <StylePicker />
            <ThemeButton />
          </div>
          <div className="flex flex-wrap items-center gap-5 text-fg-2">
            {socials.map((s) => (
              <a key={s.label} href={s.href} target="_blank" rel="noreferrer" aria-label={s.label} title={s.label} className="transition-colors hover:text-accent">
                <SocialIcon label={s.label} width={20} height={20} />
              </a>
            ))}
            <a href={profile.resume} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 border border-line-2 px-3 py-1.5 text-xs hover:border-accent hover:text-accent">
              <Download width={14} height={14} /> resume.pdf
            </a>
          </div>
          <p className="text-xs text-fg-3">
            {profile.location} · {time.hm}:{time.s} IST
          </p>
        </div>
      </header>

      {/* ---------- Scrolling right column ---------- */}
      <main id="main" className="pb-24 pt-12 lg:w-[56%] lg:py-20">
        <Section id="about" cmd="cat about.md">
          <p data-reveal className="text-xl leading-relaxed text-fg md:text-2xl">{statement}</p>
          <div data-reveal className="mt-8 grid grid-cols-2 gap-px border border-line-2 bg-line-2 sm:grid-cols-3">
            {stats.map((s) => (
              <div key={s.label} className="bg-bg p-4">
                <p className="text-2xl font-bold text-accent">
                  {s.value}
                  {s.suffix}
                </p>
                <p className="mt-1 text-[0.7rem] leading-snug text-fg-3">{s.label}</p>
              </div>
            ))}
          </div>
        </Section>

        <Section id="work" cmd="./stoksetu --describe">
          <Window title={`~/work/${erp.title.toLowerCase()} — ${erp.subtitle}`}>
            <p className="text-sm leading-relaxed text-fg-2">{erp.blurb}</p>
            <ul className="mt-5 grid gap-3 sm:grid-cols-2">
              {erp.features.map((f) => (
                <li key={f.title} className="text-sm">
                  <span className="text-accent">✓</span> <span className="text-fg">{f.title}</span>
                  <p className="pl-4 text-xs leading-relaxed text-fg-3">{f.text}</p>
                </li>
              ))}
            </ul>
            <p className="mt-5 text-xs text-fg-3">services: {erp.services.join(' · ')}</p>
            <Tags items={erp.stack} />
          </Window>
        </Section>

        <Section id="experience" cmd="git log --author=pushpendra">
          <ol className="group/list space-y-4">
            {experience.map((j) => (
              <li
                key={j.role}
                data-reveal
                className="grid gap-2 border border-transparent p-4 transition-all duration-200 hover:border-line-2 hover:bg-bg-2 sm:grid-cols-[9rem_1fr] sm:gap-6 lg:group-hover/list:opacity-45 lg:hover:!opacity-100"
              >
                <p className="pt-1 text-[0.7rem] uppercase tracking-wider text-fg-3">{j.period}</p>
                <div>
                  <h3 className="text-base font-bold text-fg">
                    {j.role} <span className="text-accent">@ {j.company}</span>
                    {j.current && <span className="ml-2 text-xs text-accent">[current]</span>}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-fg-2">{j.summary}</p>
                  <ul className="mt-2 space-y-1 text-xs leading-relaxed text-fg-3">
                    {j.points.slice(0, 3).map((p) => (
                      <li key={p}>
                        <span className="text-accent">+</span> {p}
                      </li>
                    ))}
                  </ul>
                  <Tags items={j.stack.slice(0, 6)} />
                </div>
              </li>
            ))}
          </ol>
        </Section>

        <Section id="projects" cmd="ls ~/projects">
          <ul className="group/list space-y-4">
            {projects.map((p, i) => (
              <li
                key={p.title}
                data-reveal
                className="group grid gap-4 border border-transparent p-4 transition-all duration-200 hover:border-line-2 hover:bg-bg-2 sm:grid-cols-[10rem_1fr] lg:group-hover/list:opacity-45 lg:hover:!opacity-100"
              >
                <div className="relative order-2 aspect-video overflow-hidden border border-line-2 sm:order-1">
                  <Art p={p} i={i} />
                </div>
                <div className="order-1 sm:order-2">
                  <h3 className="text-base font-bold text-fg">
                    {p.title} <span className="text-xs font-normal text-fg-3">— {p.kind}</span>
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-fg-2">{p.text}</p>
                  <div className="mt-3 flex flex-wrap gap-4 text-xs">
                    {p.live && (
                      <a href={p.live} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-accent hover:underline">
                        {p.liveLabel ?? 'live'} <ArrowUpRight width={12} height={12} />
                      </a>
                    )}
                    {p.href && (
                      <a href={p.href} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-fg-2 hover:text-accent">
                        <GitHub width={12} height={12} /> source
                      </a>
                    )}
                  </div>
                  <Tags items={p.stack.slice(0, 6)} />
                </div>
              </li>
            ))}
          </ul>
        </Section>

        <Section id="skills" cmd="cat stack.json">
          <Window title="stack.json">
            <pre className="overflow-x-auto whitespace-pre-wrap text-sm leading-relaxed">
              <span className="text-fg-3">{'{'}</span>
              {skills.map((s, i) => (
                <span key={s.group} className="block pl-4">
                  <span className="text-accent">"{s.group.toLowerCase()}"</span>
                  <span className="text-fg-3">: [</span>
                  <span className="text-fg-2">{s.items.map((t) => `"${t}"`).join(', ')}</span>
                  <span className="text-fg-3">]{i < skills.length - 1 ? ',' : ''}</span>
                </span>
              ))}
              <span className="text-fg-3">{'}'}</span>
            </pre>
          </Window>
          <div className="mt-10 grid gap-8 sm:grid-cols-2">
            <div data-reveal>
              <p className="mb-3 text-xs uppercase tracking-[0.2em] text-fg-3"># education</p>
              <ul className="space-y-3 text-sm">
                {education.map((e) => (
                  <li key={e.title}>
                    <p className="text-fg">{e.title}</p>
                    <p className="text-xs text-fg-3">
                      {e.place} · {e.period}
                      {e.note && <span className="text-accent"> · {e.note}</span>}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
            <div data-reveal>
              <p className="mb-3 text-xs uppercase tracking-[0.2em] text-fg-3"># certificates</p>
              <ul className="space-y-2 text-sm">
                {certificates.map((c) => (
                  <li key={c.title}>
                    {c.href ? (
                      <a href={c.href} target="_blank" rel="noreferrer" className="hover:text-accent">
                        → {c.title} <span className="text-xs text-fg-3">({c.issuer})</span>
                      </a>
                    ) : (
                      <span>
                        → {c.title} <span className="text-xs text-fg-3">({c.issuer})</span>
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Section>

        <Section id="contact" cmd="./contact --open">
          <Window title="contact.sh">
            <p className="text-2xl font-bold leading-tight text-fg md:text-3xl">
              Let’s build <span className="text-accent">something good.</span>
            </p>
            <p className="mt-3 text-sm text-fg-2">Open to full-time Java / Spring Boot and Full Stack roles. Have a role, a project or a question?</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href={`mailto:${profile.email}`} className="inline-flex items-center gap-2 bg-accent px-5 py-3 text-sm font-bold text-accent-ink hover:opacity-90">
                $ mail --to pushpendra <ArrowUpRight width={14} height={14} />
              </a>
              <button onClick={copyEmail} className="inline-flex items-center gap-2 border border-line-2 px-5 py-3 text-sm text-fg-2 hover:border-accent hover:text-accent">
                {profile.email} <Copy width={14} height={14} />
              </button>
            </div>
          </Window>
          <p className="mt-16 text-xs text-fg-3">
            © {new Date().getFullYear()} {profile.name} · Ctrl K command menu · Alt S next style · Alt T light / dark
          </p>
        </Section>
      </main>
    </div>
  )
}
