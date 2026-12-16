import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { nav, profile, socials } from '../data/content'
import { gsap, lockScroll, scrollToTarget } from '../lib/motion'
import { copyEmail } from '../lib/actions'
import { setStyle, STYLES, cycleStyle } from '../lib/style'
import { toggleTheme } from '../lib/theme'
import { ArrowUpRight, Copy, Download, Search, SocialIcon, Sun } from './Icons'

type Item = { id: string; group: string; label: string; hint?: string; icon?: ReactNode; run: () => void }

export default function CommandPalette() {
  const [open, setOpenRaw] = useState(false)
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const panel = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const list = useRef<HTMLUListElement>(null)

  const setOpen = (next: boolean | ((o: boolean) => boolean)) =>
    setOpenRaw((prev) => {
      const v = typeof next === 'function' ? next(prev) : next
      if (v && !prev) {
        setQuery('')
        setActive(0)
      }
      return v
    })

  const items = useMemo<Item[]>(
    () => [
      { id: 'top', group: 'Navigate', label: 'Home', hint: 'Alt 0', run: () => scrollToTarget(0) },
      ...nav.map((n, i) => ({
        id: n.id,
        group: 'Navigate',
        label: n.label,
        hint: `Alt ${i + 1}`,
        run: () => scrollToTarget(`#${n.id}`),
      })),
      { id: 'email', group: 'Actions', label: 'Copy email address', icon: <Copy />, run: copyEmail },
      {
        id: 'resume',
        group: 'Actions',
        label: 'Download resume (PDF)',
        icon: <Download />,
        run: () => window.open(profile.resume, '_blank'),
      },
      { id: 'theme', group: 'Actions', label: 'Toggle light / dark theme', icon: <Sun />, hint: 'Alt T', run: toggleTheme },
      ...STYLES.map((s) => ({
        id: `style-${s.id}`,
        group: 'Style',
        label: `${s.label} style — ${s.hint}`,
        icon: <Sun />,
        run: () => setStyle(s.id),
      })),
      ...socials.map((s) => ({
        id: s.label,
        group: 'Profiles',
        label: `Open ${s.label}`,
        icon: <SocialIcon label={s.label} width={16} height={16} />,
        run: () => window.open(s.href, '_blank', 'noopener'),
      })),
    ],
    [],
  )

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return q ? items.filter((i) => `${i.group} ${i.label}`.toLowerCase().includes(q)) : items
  }, [items, query])

  // Global shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setOpen((o) => !o)
        return
      }
      if (e.altKey && !e.ctrlKey && !e.metaKey) {
        if (e.code === 'KeyT') {
          e.preventDefault()
          toggleTheme()
          return
        }
        if (e.code === 'KeyS') {
          e.preventDefault()
          cycleStyle()
          return
        }
        const n = Number(e.code.replace('Digit', ''))
        if (!Number.isNaN(n) && n >= 0 && n <= nav.length) {
          e.preventDefault()
          scrollToTarget(n === 0 ? 0 : `#${nav[n - 1].id}`)
        }
      }
    }
    const onOpen = () => setOpen(true)
    window.addEventListener('keydown', onKey)
    window.addEventListener('palette:open', onOpen)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('palette:open', onOpen)
    }
  }, [])

  useEffect(() => {
    if (!panel.current) return
    lockScroll(open)
    if (open) {
      gsap.fromTo(panel.current, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3, ease: 'power2.out' })
      gsap.fromTo('[data-palette-box]', { y: 24, scale: 0.97 }, { y: 0, scale: 1, duration: 0.6 })
      requestAnimationFrame(() => input.current?.focus())
    } else {
      gsap.to(panel.current, { autoAlpha: 0, duration: 0.2 })
    }
  }, [open])

  useEffect(() => {
    list.current?.querySelector(`[data-i="${active}"]`)?.scrollIntoView({ block: 'nearest' })
  }, [active])

  const run = (item?: Item) => {
    if (!item) return
    setOpen(false)
    setTimeout(item.run, 120)
  }

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActive((a) => (a + 1) % Math.max(filtered.length, 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((a) => (a - 1 + filtered.length) % Math.max(filtered.length, 1))
    } else if (e.key === 'Enter') {
      run(filtered[active])
    } else if (e.key === 'Escape') {
      setOpen(false)
    }
  }

  let lastGroup = ''

  return (
    <div
      ref={panel}
      className="invisible fixed inset-0 z-[85] flex items-start justify-center bg-bg/60 px-4 pt-[14vh] opacity-0 backdrop-blur-md"
      onClick={() => setOpen(false)}
      role="dialog"
      aria-modal="true"
      aria-label="Command menu"
    >
      <div
        data-palette-box
        className="w-full max-w-xl overflow-hidden rounded-2xl border border-line-2 bg-bg-2/95 shadow-2xl shadow-black/40"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-line px-5">
          <Search className="text-fg-3" />
          <input
            ref={input}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setActive(0)
            }}
            onKeyDown={onKeyDown}
            placeholder="Jump to a section or run an action…"
            className="h-14 flex-1 bg-transparent text-[15px] text-fg outline-none placeholder:text-fg-3"
            aria-controls="palette-list"
            aria-activedescendant={filtered[active] ? `cmd-${filtered[active].id}` : undefined}
          />
          <kbd className="chip !py-0.5">Esc</kbd>
        </div>
        <ul ref={list} id="palette-list" role="listbox" className="max-h-[50vh] overflow-y-auto p-2" data-lenis-prevent>
          {filtered.length === 0 && <li className="px-4 py-8 text-center text-sm text-fg-3">No matches for “{query}”</li>}
          {filtered.map((item, i) => {
            const header = item.group !== lastGroup ? item.group : null
            lastGroup = item.group
            return (
              <li key={item.id}>
                {header && <div className="label px-3 pb-1.5 pt-3 !text-[10px]">{header}</div>}
                <button
                  id={`cmd-${item.id}`}
                  data-i={i}
                  role="option"
                  aria-selected={i === active}
                  onMouseMove={() => setActive(i)}
                  onClick={() => run(item)}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition-colors ${
                    i === active ? 'bg-fg/[0.07] text-fg' : 'text-fg-2'
                  }`}
                >
                  <span className="grid h-7 w-7 place-items-center rounded-lg border border-line text-fg-3 [&_svg]:h-4 [&_svg]:w-4">
                    {item.icon ?? <ArrowUpRight />}
                  </span>
                  <span className="flex-1">{item.label}</span>
                  {item.hint && <kbd className="font-mono text-[11px] text-fg-3">{item.hint}</kbd>}
                </button>
              </li>
            )
          })}
        </ul>
        <div className="flex items-center justify-between border-t border-line px-5 py-3 font-mono text-[11px] text-fg-3">
          <span>↑↓ move · ↵ select</span>
          <span>Ctrl K to toggle</span>
        </div>
      </div>
    </div>
  )
}
