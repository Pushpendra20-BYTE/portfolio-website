import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { profile, projects, socials } from '../data/content'
import { copyEmail } from '../lib/actions'
import { go } from '../lib/router'
import { toggleTheme } from '../lib/theme'
import { Search } from './Icons'

type Command = { label: string; hint: string; run: () => void }
const visit = (url: string) => () => window.open(url, '_blank', 'noopener')

const commands: Command[] = [
  { label: 'Home', hint: 'Page', run: () => go('') },
  { label: 'Freelance services', hint: 'Page', run: () => go('freelance/') },
  { label: 'Plan a project', hint: 'Freelance', run: () => go('freelance/#plan') },
  { label: 'Portfolio', hint: 'Page', run: () => go('portfolio/') },
  { label: 'Experience', hint: 'Portfolio', run: () => go('portfolio/#experience') },
  { label: 'Skills', hint: 'Portfolio', run: () => go('portfolio/#skills') },
  { label: 'Education and certificates', hint: 'Portfolio', run: () => go('portfolio/#education') },
  ...projects.map((p) => ({ label: p.title, hint: 'Project', run: () => go(`work/${p.slug}/`) })),
  { label: 'Open resume', hint: 'PDF', run: visit(profile.resume) },
  { label: 'Copy email address', hint: 'Action', run: () => void copyEmail() },
  { label: 'Switch light or dark theme', hint: 'Action', run: () => toggleTheme() },
  ...socials.map((s) => ({ label: s.label, hint: 'Profile', run: visit(s.href) })),
]

export default function CommandPalette() {
  const dialog = useRef<HTMLDialogElement>(null)
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)

  useEffect(() => {
    const open = () => {
      setQuery('')
      setActive(0)
      if (!dialog.current?.open) dialog.current?.showModal()
    }
    const onKey = (e: globalThis.KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        if (dialog.current?.open) dialog.current.close()
        else open()
      }
    }
    window.addEventListener('palette:open', open)
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('palette:open', open)
      window.removeEventListener('keydown', onKey)
    }
  }, [])

  const found = useMemo(() => {
    const q = query.trim().toLowerCase()
    return commands.filter((c) => `${c.label} ${c.hint}`.toLowerCase().includes(q))
  }, [query])

  const run = (c?: Command) => {
    if (!c) return
    dialog.current?.close()
    c.run()
  }

  const onKeyDown = (e: KeyboardEvent) => {
    const step = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0
    if (step && found.length) {
      e.preventDefault()
      const next = (active + step + found.length) % found.length
      setActive(next)
      document.getElementById(`cmd-${next}`)?.scrollIntoView({ block: 'nearest' })
    } else if (e.key === 'Enter') {
      e.preventDefault()
      run(found[active])
    }
  }

  return (
    <dialog ref={dialog} className="palette" aria-label="Search the site" onClick={(e) => e.target === dialog.current && dialog.current.close()}>
      <div onKeyDown={onKeyDown}>
        <label className="palette-input">
          <Search />
          <input
            type="text"
            role="combobox"
            aria-expanded="true"
            aria-controls="cmd-list"
            aria-activedescendant={found.length ? `cmd-${active}` : undefined}
            aria-label="Search pages, projects and actions"
            placeholder="Search pages, projects, actions"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setActive(0)
            }}
          />
        </label>
        <ul id="cmd-list" role="listbox" aria-label="Results">
          {found.map((c, i) => (
            <li key={c.hint + c.label} id={`cmd-${i}`} role="option" aria-selected={i === active} onPointerMove={() => setActive(i)} onClick={() => run(c)}>
              {c.label}
              <span>{c.hint}</span>
            </li>
          ))}
        </ul>
        {!found.length && <p className="palette-none">Nothing matches “{query}”.</p>}
      </div>
    </dialog>
  )
}
