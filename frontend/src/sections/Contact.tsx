import { useRef, useState, type FormEvent } from 'react'
import { copyEmail } from '../lib/actions'
import { ArrowUpRight, Check, Copy, SocialIcon } from '../components/Icons'
import Magnetic from '../components/Magnetic'
import { profile, socials } from '../data/content'
import { gsap, SplitText, useGSAP } from '../lib/motion'

// The Spring Boot backend. On a static host with no backend configured, the form opens the visitor's email app instead.
const API = (import.meta.env.VITE_API_URL as string | undefined) ?? (import.meta.env.DEV ? 'http://localhost:8080' : null)

type Status = 'idle' | 'sending' | 'sent' | 'mailto' | 'error'

function Field({ id, label, type = 'text', area = false }: { id: string; label: string; type?: string; area?: boolean }) {
  const cls =
    'peer w-full border-b border-line-2 bg-transparent pb-3 pt-7 text-lg text-fg outline-none transition-colors placeholder:text-transparent focus:border-accent'
  return (
    <div className="relative">
      {area ? (
        <textarea id={id} name={id} required rows={4} placeholder={label} className={`${cls} resize-none`} maxLength={2000} />
      ) : (
        <input id={id} name={id} type={type} required placeholder={label} className={cls} maxLength={200} autoComplete={id === 'subject' ? 'off' : id} />
      )}
      <label
        htmlFor={id}
        className="pointer-events-none absolute left-0 top-7 text-lg text-fg-3 transition-all duration-300 ease-expo peer-focus:top-0 peer-focus:text-xs peer-focus:text-accent peer-[:not(:placeholder-shown)]:top-0 peer-[:not(:placeholder-shown)]:text-xs"
      >
        {label}
      </label>
    </div>
  )
}

export default function Contact() {
  const root = useRef<HTMLElement>(null)
  const [status, setStatus] = useState<Status>('idle')
  const [copied, setCopied] = useState(false)

  useGSAP(
    () => {
      const split = new SplitText('[data-big]', { type: 'chars', charsClass: 'inline-block' })
      gsap.from(split.chars, {
        yPercent: 120,
        rotate: 10,
        stagger: 0.02,
        duration: 1.3,
        scrollTrigger: { trigger: '[data-big]', start: 'top 85%' },
      })
      gsap.from('[data-c]', {
        y: 40,
        opacity: 0,
        stagger: 0.08,
        duration: 1.1,
        scrollTrigger: { trigger: '[data-cgrid]', start: 'top 85%' },
      })
      return () => split.revert()
    },
    { scope: root },
  )

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const data = Object.fromEntries(new FormData(form)) as Record<string, string>
    if (!API) {
      const subject = data.subject.trim() || `Hello from ${data.name.trim()}`
      const body = `${data.message.trim()}\n\n${data.name.trim()}\n${data.email.trim()}`
      window.location.href = `mailto:${profile.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
      setStatus('mailto')
      return
    }
    setStatus('sending')
    try {
      const res = await fetch(`${API}/api/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: data.name.trim(),
          email: data.email.trim(),
          subject: data.subject.trim(),
          message: data.message.trim(),
        }),
      })
      if (!res.ok) throw new Error(String(res.status))
      setStatus('sent')
      form.reset()
    } catch {
      setStatus('error')
    }
  }

  const onCopy = () => {
    copyEmail()
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <section ref={root} id="contact" className="container-x pb-16 pt-20 md:pt-28">
      <p className="label mb-8">
        <span className="text-accent">08</span> — Contact
      </p>
      <h2 className="display text-[clamp(3rem,11vw,11rem)]">
        <span className="line-mask">
          <span data-big>Let’s build</span>
        </span>
        <span className="line-mask">
          <span data-big className="serif italic text-accent">
            something good.
          </span>
        </span>
      </h2>

      <div data-cgrid className="mt-20 grid gap-16 lg:grid-cols-12">
        <div className="space-y-10 lg:col-span-5">
          <p data-c className="max-w-md text-lg leading-relaxed text-fg-2">
            I’m looking for full-time Java / Spring Boot and Full Stack roles. Have a role, a project or a question? My inbox is open.
          </p>

          <div data-c>
            <p className="label mb-3">Email</p>
            <div className="flex flex-wrap items-center gap-3">
              <a href={`mailto:${profile.email}`} className="group relative text-[clamp(1.1rem,2vw,1.6rem)] font-medium">
                {profile.email}
                <span className="absolute -bottom-1 left-0 h-px w-full origin-right scale-x-0 bg-accent transition-transform duration-500 ease-expo group-hover:origin-left group-hover:scale-x-100" />
              </a>
              <button
                onClick={onCopy}
                className="grid h-9 w-9 place-items-center rounded-full border border-line-2 text-fg-2 transition-colors hover:text-fg"
                aria-label="Copy email address"
              >
                {copied ? <Check width={15} height={15} className="text-accent" /> : <Copy width={15} height={15} />}
              </button>
            </div>
          </div>

          <div data-c>
            <p className="label mb-4">Elsewhere</p>
            <div className="flex flex-wrap gap-3">
              {socials.map((s) => (
                <Magnetic key={s.label} strength={0.4}>
                  <a
                    href={s.href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={s.label}
                    className="grid h-14 w-14 place-items-center rounded-full border border-line-2 text-fg-2 transition-colors duration-300 hover:border-accent hover:bg-accent hover:text-accent-ink"
                  >
                    <SocialIcon label={s.label} width={20} height={20} />
                  </a>
                </Magnetic>
              ))}
            </div>
          </div>
        </div>

        <form data-c onSubmit={onSubmit} className="space-y-8 lg:col-span-6 lg:col-start-7" aria-describedby="form-status">
          <div className="grid gap-8 sm:grid-cols-2">
            <Field id="name" label="Your name" />
            <Field id="email" label="Email address" type="email" />
          </div>
          <Field id="subject" label="Subject" />
          <Field id="message" label="Tell me about it" area />

          <div className="flex flex-wrap items-center justify-between gap-6 pt-2">
            <p id="form-status" role="status" className="text-sm text-fg-2">
              {status === 'sent' && <span className="text-accent">Thanks — your message is on its way. I’ll reply soon.</span>}
              {status === 'mailto' && (
                <span className="text-accent">Your email app has opened with the message filled in — just press send.</span>
              )}
              {status === 'error' && (
                <span>
                  Couldn’t reach the server.{' '}
                  <a className="underline decoration-accent underline-offset-4" href={`mailto:${profile.email}`}>
                    Email me directly
                  </a>
                  .
                </span>
              )}
            </p>
            <Magnetic strength={0.3}>
              <button
                type="submit"
                disabled={status === 'sending'}
                className="group relative grid h-36 w-36 place-items-center overflow-hidden rounded-full bg-accent text-accent-ink transition-transform disabled:opacity-60"
              >
                <span className="absolute inset-0 translate-y-full rounded-full bg-fg transition-transform duration-500 ease-expo group-hover:translate-y-0" />
                <span className="relative flex items-center gap-1.5 font-medium transition-colors duration-500 group-hover:text-bg">
                  {status === 'sending' ? 'Sending…' : 'Send'}
                  <ArrowUpRight width={16} height={16} />
                </span>
              </button>
            </Magnetic>
          </div>
        </form>
      </div>
    </section>
  )
}
