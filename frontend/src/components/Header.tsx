import { useEffect, useState } from 'react'
import { profile, projects } from '../data/content'
import { openPalette, whatsappLink } from '../lib/actions'
import { href, Link } from '../lib/router'
import { setStill, useStill } from '../lib/still'
import { setSound } from '../universe/sound'
import { ChatBubble, Close, Menu, Pause, Play, Search, SoundOff, SoundOn } from './Icons'

const links = [
  { to: 'freelance/', label: 'Freelance' },
  { to: 'portfolio/', label: 'Portfolio' },
  { to: '/#solar', label: 'Projects' },
]

export default function Header({ route }: { route: string }) {
  const still = useStill()
  const [sound, setSoundOn] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    const wide = window.matchMedia('(min-width: 800px)')
    const onWide = () => setOpen(false)
    window.addEventListener('keydown', onKey)
    wide.addEventListener('change', onWide)
    return () => {
      window.removeEventListener('keydown', onKey)
      wide.removeEventListener('change', onWide)
    }
  }, [open])

  const current = (to: string) => (to.replace(/\/$/, '') === route ? 'page' : undefined)
  const project = projects.find((p) => route === `work/${p.slug}`)
  const wa = whatsappLink(project ? `Hi Pushpendra, I saw ${project.title} on your website and need something similar.` : 'Hi Pushpendra, I saw your website.')
  const contact = route === 'freelance' ? '#plan' : '#contact'

  return (
    <header className="header">
      <div className="wrap header-row">
        <Link to="" className="brand" onClick={() => setOpen(false)}>
          <img className="brand-mark" src={href('icon.svg')} alt="" width={30} height={30} />
          <span className="brand-long">{profile.name}</span>
          <span className="brand-short">{profile.first}</span>
        </Link>

        <nav id="nav" className="nav" data-open={open} aria-label="Main">
          {links.map((l) => (
            <Link key={l.label} to={l.to} aria-current={current(l.to)} onClick={() => setOpen(false)}>
              {l.label}
            </Link>
          ))}
          <a href={profile.resume} target="_blank" rel="noreferrer" onClick={() => setOpen(false)}>
            Resume
          </a>
        </nav>

        <div className="header-tools">
          <button className="icon-btn hide-s" onClick={openPalette} aria-label="Search the site (Ctrl+K)" title="Search (Ctrl+K)">
            <Search />
          </button>
          <button className="icon-btn" onClick={() => setStill(!still)} aria-label={still ? 'Play motion' : 'Pause motion'} title={still ? 'Play motion' : 'Pause motion'}>
            {still ? <Play /> : <Pause />}
          </button>
          <button className="icon-btn" aria-pressed={sound}
            aria-label="Ambient sound"
            title={sound ? 'Sound on' : 'Sound off'}
            onClick={() => {
              setSound(!sound)
              setSoundOn(!sound)
            }}
          >
            {sound ? <SoundOn /> : <SoundOff />}
          </button>
          {wa ? (
            <a href={wa} target="_blank" rel="noreferrer" className="btn btn-main btn-s">
              <ChatBubble /> WhatsApp
            </a>
          ) : (
            <Link to={contact} className="btn btn-main btn-s" onClick={() => setOpen(false)}>
              Let’s talk
            </Link>
          )}
          <button className="icon-btn menu-btn" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="nav" aria-label={open ? 'Close menu' : 'Open menu'}>
            {open ? <Close /> : <Menu />}
          </button>
        </div>
      </div>
    </header>
  )
}
