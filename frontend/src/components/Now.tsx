import { useEffect, useState } from 'react'
import { profile } from '../data/content'

type Repo = { name: string; html_url: string; description: string | null; language: string | null; pushed_at: string; fork: boolean }

const GITHUB = 'https://github.com/Pushpendra20-BYTE'
const REPO_KEY = 'psr-repos'

function cached(): Repo[] | null {
  try {
    const raw = sessionStorage.getItem(REPO_KEY)
    return raw ? (JSON.parse(raw) as Repo[]) : null
  } catch {
    return null
  }
}

/** Public repos, most recently pushed first. Cached for the session so reloads don't spend the API quota. */
function useRepos() {
  const [repos, setRepos] = useState<Repo[] | null>(null)
  const [failed, setFailed] = useState(false)
  const have = repos !== null
  useEffect(() => {
    if (have) return
    const saved = cached()
    if (saved) {
      queueMicrotask(() => setRepos(saved))
      return
    }
    const ctrl = new AbortController()
    fetch('https://api.github.com/users/Pushpendra20-BYTE/repos?sort=pushed&per_page=12', { signal: ctrl.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((all: Repo[]) => {
        const list = all.filter((r) => !r.fork).slice(0, 4)
        setRepos(list)
        try {
          sessionStorage.setItem(REPO_KEY, JSON.stringify(list))
        } catch {
          /* storage blocked: fetch again next time */
        }
      })
      .catch((e: Error) => {
        if (e.name !== 'AbortError') setFailed(true)
      })
    return () => ctrl.abort()
  }, [have])
  return { repos, failed }
}

const date = (iso: string) => new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })

export function Clock() {
  const [now, setNow] = useState<Date | null>(null)
  useEffect(() => {
    queueMicrotask(() => setNow(new Date()))
    const t = setInterval(() => setNow(new Date()), 5000)
    return () => clearInterval(t)
  }, [])
  return <>{now ? `, ${now.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', timeZone: profile.timezone })} now` : ''}</>
}

export function Repos() {
  const { repos, failed } = useRepos()
  return (
    <div className="repos">
      <h3>Latest on GitHub</h3>
      {!repos && !failed && <p className="muted">Loading repositories</p>}
      {failed && (
        <p>
          GitHub didn’t answer just now.{' '}
          <a href={GITHUB} target="_blank" rel="noreferrer">
            See my repositories there
          </a>
        </p>
      )}
      <ul>
        {repos?.map((r) => (
          <li key={r.name}>
            <a href={r.html_url} target="_blank" rel="noreferrer">
              {r.name}
            </a>
            <span className="muted">{[r.language, `updated ${date(r.pushed_at)}`].filter(Boolean).join(', ')}</span>
            {r.description && <p>{r.description.replace(/InvenLogic/gi, 'StokSetu')}</p>}
          </li>
        ))}
      </ul>
    </div>
  )
}
