import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight } from '../components/Icons'
import SectionHead from '../components/SectionHead'
import { profile } from '../data/content'
import { openPalette } from '../lib/actions'
import { gsap, useGSAP } from '../lib/motion'

type Repo = { name: string; html_url: string; description: string | null; language: string | null; pushed_at: string; fork: boolean }

const GITHUB_USER = 'Pushpendra20-BYTE'

/** Public repos, most recently pushed first. Cached for the session so reloads don't spend the API quota. */
const REPO_KEY = 'psr-repos'

function cachedRepos(): Repo[] | null {
  try {
    const raw = sessionStorage.getItem(REPO_KEY)
    return raw ? (JSON.parse(raw) as Repo[]) : null
  } catch {
    return null
  }
}

function useRepos() {
  const [repos, setRepos] = useState<Repo[] | null>(cachedRepos)
  const [failed, setFailed] = useState(false)
  const haveCache = repos !== null
  useEffect(() => {
    if (haveCache) return
    const key = REPO_KEY
    const ctrl = new AbortController()
    fetch(`https://api.github.com/users/${GITHUB_USER}/repos?sort=pushed&per_page=12`, { signal: ctrl.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((all: Repo[]) => {
        const list = all.filter((r) => !r.fork).slice(0, 4)
        setRepos(list)
        try {
          sessionStorage.setItem(key, JSON.stringify(list))
        } catch {
          /* ignore */
        }
      })
      .catch((e) => {
        if (e?.name !== 'AbortError') setFailed(true)
      })
    return () => ctrl.abort()
  }, [haveCache])
  return { repos, failed }
}

const ago = (iso: string) => {
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000)
  if (days < 1) return 'today'
  if (days < 2) return 'yesterday'
  if (days < 30) return `${days} days ago`
  const months = Math.floor(days / 30)
  return months < 12 ? `${months} mo ago` : `${Math.floor(months / 12)} yr ago`
}

function Clock() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(t)
  }, [])
  const parts = new Intl.DateTimeFormat('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
    timeZone: profile.timezone,
  }).formatToParts(now)
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? '00'
  const hour = Number(get('hour'))
  const awake = hour >= 8 && hour < 23
  return (
    <>
      <div className="display flex items-baseline font-mono text-[clamp(2.6rem,5vw,4.4rem)] tabular-nums">
        {get('hour')}
        <span className="animate-pulse text-accent">:</span>
        {get('minute')}
        <span className="ml-2 text-[0.4em] text-fg-3">{get('second')}</span>
      </div>
      <p className="mt-3 flex items-center gap-2 text-sm text-fg-2">
        <span className={`h-2 w-2 rounded-full ${awake ? 'bg-accent' : 'bg-fg-3'}`} />
        {awake ? 'Probably at the keyboard' : 'Probably asleep — I’ll reply in the morning'}
      </p>
    </>
  )
}

const card = 'spot relative overflow-hidden rounded-3xl border border-line bg-bg-2/60 p-6 md:p-8'

export default function Now() {
  const root = useRef<HTMLElement>(null)
  const { repos, failed } = useRepos()

  useGSAP(
    () => {
      gsap.from('[data-bento]', {
        y: 70,
        opacity: 0,
        scale: 0.96,
        stagger: 0.08,
        duration: 1.3,
        scrollTrigger: { trigger: '[data-bento-grid]', start: 'top 82%' },
      })
    },
    { scope: root },
  )

  return (
    <section ref={root} id="now" className="container-x py-20 md:py-28">
      <SectionHead
        index="06"
        label="Now"
        title={
          <>
            What I’m up to <span className="serif italic text-fg-2">right now.</span>
          </>
        }
      />

      <div data-bento-grid className="grid gap-4 md:grid-cols-6">
        <article data-bento className={`${card} md:col-span-2`}>
          <p className="label mb-8">Local time · Indore</p>
          <Clock />
        </article>

        <article data-bento className={`${card} md:col-span-4`}>
          <p className="label mb-8">Recently shipped · InvenLogic</p>
          <h3 className="text-[clamp(1.6rem,3vw,2.4rem)] font-medium leading-tight tracking-tight">
            StokSetu <span className="serif italic text-fg-2">cloud ERP</span>
          </h3>
          <p className="mt-3 max-w-lg text-fg-2">
            The React 19 + TypeScript front end I built for inventory, sales, purchase, accounting and GST — on top of eleven microservices, nine of them Java Spring Boot.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            {['React 19', 'TypeScript', 'Spring Boot', 'PostgreSQL', 'Docker'].map((s) => (
              <span key={s} className="chip">
                {s}
              </span>
            ))}
          </div>
          <div
            aria-hidden
            className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-accent/20 blur-3xl"
          />
        </article>

        <article data-bento className={`${card} md:col-span-4`}>
          <div className="mb-6 flex items-center justify-between">
            <p className="label">Latest on GitHub</p>
            <a
              href={`https://github.com/${GITHUB_USER}`}
              target="_blank"
              rel="noreferrer"
              className="label flex items-center gap-1 transition-colors hover:!text-fg"
            >
              @{GITHUB_USER} <ArrowUpRight width={12} height={12} />
            </a>
          </div>
          {!repos && !failed && (
            <ul className="space-y-3" aria-busy="true" aria-label="Loading repositories">
              {[0, 1, 2].map((i) => (
                <li key={i} className="h-12 animate-pulse rounded-xl bg-fg/[0.05]" />
              ))}
            </ul>
          )}
          {failed && (
            <p className="text-fg-2">
              GitHub didn’t answer just now.{' '}
              <a className="text-fg underline decoration-accent underline-offset-4" href={`https://github.com/${GITHUB_USER}`} target="_blank" rel="noreferrer">
                See my repositories on GitHub
              </a>
              .
            </p>
          )}
          {repos && (
            <ul className="divide-y divide-line">
              {repos.map((r) => (
                <li key={r.name}>
                  <a
                    href={r.html_url}
                    target="_blank"
                    rel="noreferrer"
                    className="group flex items-center gap-4 py-3.5"
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium transition-colors group-hover:text-accent">{r.name}</span>
                      {r.description && (
                        <span className="block truncate text-sm text-fg-3">{r.description.replace(/InvenLogic/gi, 'StokSetu')}</span>
                      )}
                    </span>
                    {r.language && <span className="chip hidden sm:inline-flex">{r.language}</span>}
                    <span className="shrink-0 font-mono text-xs text-fg-3">{ago(r.pushed_at)}</span>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </article>

        <article data-bento className={`${card} md:col-span-2`}>
          <p className="label mb-8">Open to</p>
          <p className="text-2xl font-medium leading-snug tracking-tight">
            Full-time <span className="serif italic text-accent">Java / Spring Boot</span> and Full Stack roles.
          </p>
          <p className="mt-4 text-sm text-fg-2">Based in Indore, India.</p>
        </article>

        <article data-bento className={`${card} md:col-span-6`}>
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="label mb-3">Try it</p>
              <p className="max-w-xl text-lg text-fg-2">
                I build keyboard-first interfaces at work, so this site has them too. Open the command menu and jump anywhere.
              </p>
            </div>
            <button
              onClick={openPalette}
              className="group flex items-center gap-2 self-start md:self-auto"
              aria-label="Open the command menu"
            >
              {['Ctrl', 'K'].map((k) => (
                <kbd
                  key={k}
                  className="grid h-16 min-w-16 place-items-center rounded-2xl border border-line-2 border-b-4 bg-bg-3 px-5 font-mono text-xl transition-all duration-150 group-hover:translate-y-0.5 group-hover:border-b-2 group-hover:border-accent group-hover:text-accent"
                >
                  {k}
                </kbd>
              ))}
            </button>
          </div>
        </article>
      </div>
    </section>
  )
}
