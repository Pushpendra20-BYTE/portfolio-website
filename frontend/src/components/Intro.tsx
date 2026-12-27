import { useEffect, useState } from 'react'
import { profile } from '../data/content'
import { reducedMotion } from '../lib/actions'

/** Opening titles: once per visit, never blocks a click or a scroll. */
export default function Intro() {
  const [on, setOn] = useState(() => {
    try {
      return !reducedMotion() && !sessionStorage.getItem('psr-intro')
    } catch {
      return false
    }
  })
  useEffect(() => {
    if (!on) return
    const end = () => setOn(false)
    const t = setTimeout(end, 3400)
    window.addEventListener('wheel', end, { passive: true, once: true })
    window.addEventListener('pointerdown', end, { once: true })
    window.addEventListener('keydown', end, { once: true })
    return () => {
      clearTimeout(t)
      window.removeEventListener('wheel', end)
      window.removeEventListener('pointerdown', end)
      window.removeEventListener('keydown', end)
      try {
        sessionStorage.setItem('psr-intro', '1')
      } catch {
        /* storage blocked: the titles simply play again */
      }
    }
  }, [on])
  if (!on) return null
  return (
    <div className="intro" aria-hidden>
      <p>{profile.name}</p>
    </div>
  )
}
