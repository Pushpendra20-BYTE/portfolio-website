import { profile } from '../data/content'

export const openPalette = () => window.dispatchEvent(new Event('palette:open'))

export const toast = (message: string) => window.dispatchEvent(new CustomEvent('toast', { detail: message }))

export const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

export async function copy(text: string, done: string) {
  try {
    await navigator.clipboard.writeText(text)
    toast(done)
  } catch {
    toast(`Couldn’t copy. Email: ${profile.email}`)
  }
}

export const copyEmail = () => copy(profile.email, 'Email address copied')

// The Spring Boot backend. On a static host with no backend configured, messages open in the visitor's email app instead.
const API = (import.meta.env.VITE_API_URL as string | undefined) ?? (import.meta.env.DEV ? 'http://localhost:8080' : null)

export type Message = { name: string; email: string; subject: string; message: string }
export type SendStatus = 'idle' | 'sending' | 'sent' | 'mailto' | 'error'

export const asText = (m: Message) => `${m.message}\n\n${m.name}\n${m.email}`

export async function send(m: Message): Promise<SendStatus> {
  if (!API) {
    window.location.href = `mailto:${profile.email}?subject=${encodeURIComponent(m.subject)}&body=${encodeURIComponent(asText(m))}`
    return 'mailto'
  }
  try {
    const res = await fetch(`${API}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(m),
    })
    return res.ok ? 'sent' : 'error'
  } catch {
    return 'error'
  }
}

export const whatsappLink = (text: string) => (profile.whatsapp ? `https://wa.me/${profile.whatsapp}?text=${encodeURIComponent(text)}` : null)
