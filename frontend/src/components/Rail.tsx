import { useEffect, useState } from 'react'
import { Link } from '../lib/router'

const chapters = [
  ['universe', 'Universe'],
  ['solar', 'Solar system'],
  ['yours', 'Your planet'],
  ['air', 'Air'],
  ['water', 'Water'],
  ['dust', 'Dust'],
] as const

/** Chapter marks at the edge of the screen */
export default function Rail() {
  const [at, setAt] = useState<string>('universe')
  useEffect(() => {
    const onScroll = () => {
      const passed = chapters.filter(([id]) => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) < window.innerHeight * 0.55)
      setAt(passed.at(-1)?.[0] ?? 'universe')
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  return (
    <nav className="rail" aria-label="Chapters">
      {chapters.map(([id, label]) => (
        <Link key={id} to={`#${id}`} aria-current={at === id ? 'true' : undefined}>
          <span>{label}</span>
        </Link>
      ))}
    </nav>
  )
}
