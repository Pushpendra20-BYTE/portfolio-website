import { useEffect, useRef, useState, type ReactNode } from 'react'
import { projects, type Project } from '../data/content'
import { reducedMotion } from '../lib/actions'
import { go, Link } from '../lib/router'
import { ArrowRight } from './Icons'
import Shot from './Shot'

const items: { slug: string; tab: string; line: string }[] = [
  { slug: 'hrms', tab: 'HRMS', line: 'Attendance, leave and payroll in one place' },
  { slug: 'stoksetu', tab: 'ERP', line: 'Stock, sales, accounts and GST in one app' },
  { slug: 'ai-image-identifier', tab: 'AI', line: 'Describes a photo and answers questions about it' },
  { slug: 'vikaspath', tab: 'Website', line: 'A live website an NGO updates itself' },
]
const bySlug = (slug: string) => projects.find((p) => p.slug === slug) as Project

export function Window({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="window">
      <div className="window-bar" aria-hidden>
        <i />
        <i />
        <i />
        <span>{title}</span>
      </div>
      {children}
    </div>
  )
}

/** Real projects as app windows standing in a 3D arc. Turns by itself until the visitor takes over. */
export default function Showcase() {
  const [at, setAt] = useState(0)
  const [auto, setAuto] = useState(() => !reducedMotion())
  const [hover, setHover] = useState(false)
  const start = useRef<number | null>(null)
  const n = items.length

  useEffect(() => {
    if (!auto || hover) return
    const t = setInterval(() => !document.hidden && setAt((i) => (i + 1) % n), 4200)
    return () => clearInterval(t)
  }, [auto, hover, n])

  const show = (i: number) => {
    setAuto(false)
    setAt((i + n) % n)
  }
  const current = items[at]

  return (
    <div className="showcase" onPointerEnter={() => setHover(true)} onPointerLeave={() => setHover(false)} onFocus={() => setHover(true)} onBlur={() => setHover(false)}>
      <div
        className="arc"
        onPointerMove={(e) => {
          if (e.pointerType !== 'mouse') return
          const box = e.currentTarget.getBoundingClientRect()
          e.currentTarget.style.setProperty('--ry', `${((e.clientX - box.left) / box.width - 0.5) * 10}deg`)
          e.currentTarget.style.setProperty('--rx', `${(0.5 - (e.clientY - box.top) / box.height) * 8}deg`)
        }}
        onPointerLeave={(e) => {
          e.currentTarget.style.removeProperty('--ry')
          e.currentTarget.style.removeProperty('--rx')
        }}
        onTouchStart={(e) => (start.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          const dx = e.changedTouches[0].clientX - (start.current ?? 0)
          if (Math.abs(dx) > 40) show(at + (dx < 0 ? 1 : -1))
        }}
      >
        {items.map((item, i) => {
          // Shortest way round the ring: 0 is in front, 1 right, -1 left, 2 at the back
          const d = ((i - at + n + 1) % n) - 1
          return (
            <div
              key={item.slug}
              className="arc-item"
              data-d={d}
              aria-hidden
              onClick={() => (d === 0 ? go(`work/${item.slug}/`) : show(i))}
            >
              <Window title={bySlug(item.slug).title}>
                <Shot p={bySlug(item.slug)} eager />
              </Window>
            </div>
          )
        })}
      </div>
      <div className="tabs" role="group" aria-label="Choose a project to show">
        {items.map((item, i) => (
          <button key={item.slug} aria-pressed={i === at} onClick={() => show(i)}>
            {item.tab}
          </button>
        ))}
      </div>
      <p className="showcase-line">
        {current.line}
        <Link to={`work/${current.slug}/`} className="more">
          See {bySlug(current.slug).title} <ArrowRight />
        </Link>
      </p>
    </div>
  )
}
