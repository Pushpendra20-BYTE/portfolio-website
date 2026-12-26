import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import { setStyle, STYLES, useSiteStyle, type SiteStyle } from '../lib/style'

/** Small swatch for each style, so the choice reads at a glance. */
const SWATCH: Record<SiteStyle, string> = {
  studio: 'bg-[conic-gradient(from_200deg,#d4ff5a,#0b0d02,#d4ff5a)]',
  cinema: 'bg-[linear-gradient(135deg,#3fc1c9,#0b0907_45%,#0b0907_55%,#f2b544)]',
  orbit: 'bg-[radial-gradient(circle_at_35%_30%,#ffffff,#8f7bff_35%,#5ce1ff_70%,#04050d)]',
}

/**
 * Site style dropdown (Studio / Cinema / Orbit). A button shows the current style; the menu lists all three
 * with a short description. Keyboard: arrows open and move, Enter/Space choose, Escape closes.
 * `size="lg"` is the roomier mobile-menu version.
 */
export default function StylePicker({ size = 'sm', className = '' }: { size?: 'sm' | 'lg'; className?: string }) {
  const current = useSiteStyle()
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const items = useRef<(HTMLButtonElement | null)[]>([])
  const id = useId()
  const active = STYLES.find((s) => s.id === current) ?? STYLES[0]
  const lg = size === 'lg'

  // Close on outside click or Escape; focus the selected option when the menu opens
  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: globalThis.KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('keydown', onKey)
    requestAnimationFrame(() => items.current[STYLES.findIndex((s) => s.id === current)]?.focus())
    return () => {
      document.removeEventListener('pointerdown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open, current])

  const onTriggerKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      setOpen(true)
    }
  }
  const onMenuKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const i = items.current.findIndex((el) => el === document.activeElement)
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      const next = (i + (e.key === 'ArrowDown' ? 1 : -1) + STYLES.length) % STYLES.length
      items.current[next]?.focus()
    } else if (e.key === 'Tab') {
      setOpen(false)
    }
  }
  const choose = (s: SiteStyle) => {
    setOpen(false)
    setStyle(s)
  }

  return (
    <div ref={root} className={`style-picker relative ${className}`}>
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={`${id}-menu`}
        aria-label={`Site style: ${active.label}`}
        onClick={() => setOpen((o) => !o)}
        onKeyDown={onTriggerKey}
        className={`flex items-center gap-2 rounded-full border border-line bg-bg/50 text-fg backdrop-blur-xl transition-colors hover:border-line-2 ${
          lg ? 'px-4 py-2.5 text-sm' : 'py-1.5 pl-1.5 pr-2.5 text-[12px]'
        }`}
      >
        <span className={`h-4 w-4 shrink-0 rounded-full ring-1 ring-line-2 ${SWATCH[active.id]}`} aria-hidden />
        <span>{active.label}</span>
        <svg viewBox="0 0 12 12" width="10" height="10" aria-hidden className={`text-fg-2 transition-transform duration-300 ${open ? 'rotate-180' : ''}`}>
          <path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      {open && (
        <div
          id={`${id}-menu`}
          role="menu"
          aria-label="Site style"
          onKeyDown={onMenuKey}
          className={`style-menu absolute top-full z-[90] mt-2 w-64 overflow-hidden rounded-2xl border border-line-2 bg-bg-2 p-1.5 shadow-[0_20px_50px_-12px_rgba(0,0,0,0.5)] ${
            lg ? 'left-0' : 'right-0'
          }`}
        >
          <p className="px-3 pb-1.5 pt-2 font-mono text-[10px] uppercase tracking-[0.18em] text-fg-3">Site style</p>
          {STYLES.map((s, i) => {
            const on = s.id === current
            return (
              <button
                key={s.id}
                ref={(el) => void (items.current[i] = el)}
                type="button"
                role="menuitemradio"
                aria-checked={on}
                onClick={() => choose(s.id)}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left outline-none transition-colors focus-visible:bg-fg/[0.08] ${
                  on ? 'bg-fg/[0.07]' : 'hover:bg-fg/[0.05]'
                }`}
              >
                <span className={`h-7 w-7 shrink-0 rounded-full ring-1 ring-line-2 ${SWATCH[s.id]}`} aria-hidden />
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-medium text-fg">{s.label}</span>
                  <span className="block truncate text-xs text-fg-2">{s.hint}</span>
                </span>
                {on && (
                  <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden className="shrink-0 text-accent">
                    <path d="m3.5 8.5 3 3 6-7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
