import { useEffect, useState } from 'react'
import { projects } from '../data/content'
import { whatsappLink } from '../lib/actions'
import { ChatBubble } from './Icons'

/** WhatsApp, always one tap away: appears after the first screen, and steps aside where the page has its own button */
export default function Chat({ route }: { route: string }) {
  const [show, setShow] = useState(false)
  useEffect(() => {
    const check = () => {
      const busy = [...document.querySelectorAll('#contact, #plan, #yours')].some((el) => {
        const r = el.getBoundingClientRect()
        return r.top < window.innerHeight * 0.85 && r.bottom > window.innerHeight * 0.3
      })
      setShow(window.scrollY > window.innerHeight * 0.5 && !busy)
    }
    check()
    window.addEventListener('scroll', check, { passive: true })
    return () => window.removeEventListener('scroll', check)
  }, [route])

  const project = projects.find((p) => route === `work/${p.slug}`)
  const link = whatsappLink(project ? `Hi Pushpendra, I saw ${project.title} on your website and need something similar.` : 'Hi Pushpendra, I saw your website.')
  if (!link) return null
  return (
    <a className="chat" data-show={show} href={link} target="_blank" rel="noreferrer" tabIndex={show ? undefined : -1} aria-hidden={!show}>
      <ChatBubble /> WhatsApp
    </a>
  )
}
