import { useEffect, useState, type RefObject } from 'react'
import { Moon, Sun } from '../components/Icons'
import { profile } from '../data/content'
import { scrollToTarget } from '../lib/motion'
import { useTheme } from '../lib/theme'

/** Local time in the profile's time zone, ticking every second. */
export function useClock() {
  const fmt = () => {
    const parts = new Intl.DateTimeFormat('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
      timeZone: profile.timezone,
    }).formatToParts(new Date())
    const get = (t: string) => parts.find((p) => p.type === t)?.value ?? '00'
    return { hm: `${get('hour')}:${get('minute')}`, s: get('second') }
  }
  const [time, setTime] = useState(fmt)
  useEffect(() => {
    const t = setInterval(() => setTime(fmt()), 1000)
    return () => clearInterval(t)
  }, [])
  return time
}

/** Id of the section currently in the middle of the screen. */
export function useActiveSection(ids: string[]) {
  const [active, setActive] = useState(ids[0])
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-40% 0px -55% 0px' },
    )
    ids.forEach((id) => {
      const el = document.getElementById(id)
      if (el) io.observe(el)
    })
    return () => io.disconnect()
  }, [ids])
  return active
}

/** Adds `is-in` to every [data-reveal] inside root as it scrolls into view (once). CSS does the motion. */
export function useReveal(root: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const els = root.current?.querySelectorAll<HTMLElement>('[data-reveal]') ?? []
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (!e.isIntersecting) return
          e.target.classList.add('is-in')
          io.unobserve(e.target)
        }),
      { rootMargin: '0px 0px -8% 0px' },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [root])
}

export const goTo = (id: string) => scrollToTarget(`#${id}`)

export function ThemeButton({ className = '' }: { className?: string }) {
  const { theme, toggle } = useTheme()
  return (
    <button
      onClick={toggle}
      className={`grid h-10 w-10 shrink-0 place-items-center border border-line bg-bg/50 backdrop-blur-xl transition-transform duration-500 hover:rotate-45 ${className}`}
      aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
    >
      {theme === 'dark' ? <Sun width={16} height={16} /> : <Moon width={16} height={16} />}
    </button>
  )
}
