import { useState, type FormEvent } from 'react'
import { profile, socials } from '../data/content'
import { asText, copy, copyEmail, send, whatsappLink, type Message, type SendStatus } from '../lib/actions'
import { Copy, SocialIcon } from './Icons'

const reasons = ['I need something built', 'I’m hiring', 'Something else']

export function SendResult({ status, message }: { status: SendStatus; message: Message | null }) {
  return (
    <div role="status" className="send-result">
      {status === 'sent' && <p>Thanks, your message has been sent.</p>}
      {(status === 'mailto' || status === 'error') && message && (
        <>
          <p>
            {status === 'mailto' ? 'Your email app should now be open with the message filled in. Press send there.' : 'The message couldn’t be sent from here.'}{' '}
            {status === 'mailto' ? 'If nothing opened, copy it' : 'Copy it'} and email {profile.email}.
          </p>
          <button type="button" className="btn btn-line btn-s" onClick={() => void copy(asText(message), 'Message copied')}>
            <Copy /> Copy message
          </button>
        </>
      )}
    </div>
  )
}

export default function Contact({ reason = 0, title = 'Tell me what you need.', text }: { reason?: number; title?: string; text: string }) {
  const [why, setWhy] = useState(reason)
  const [status, setStatus] = useState<SendStatus>('idle')
  const [message, setMessage] = useState<Message | null>(null)
  const wa = whatsappLink('Hi Pushpendra, I saw your website.')

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const d = Object.fromEntries(new FormData(form)) as Record<string, string>
    const m = { name: d.name.trim(), email: d.email.trim(), subject: `${reasons[why]}: ${d.name.trim()}`, message: d.message.trim() }
    setMessage(m)
    setStatus('sending')
    const result = await send(m)
    setStatus(result)
    if (result === 'sent') form.reset()
  }

  return (
    <section id="contact" className="band" data-scene="dust" data-dim="0.45">
      <div className="wrap split">
        <div>
          <h2>{title}</h2>
          <p className="lead">{text}</p>
          <p className="contact-mail">
            <a href={`mailto:${profile.email}`}>{profile.email}</a>
            <button className="icon-btn" onClick={() => void copyEmail()} aria-label="Copy email address">
              <Copy />
            </button>
          </p>
          <div className="socials">
            {socials.map((s) => (
              <a key={s.label} className="icon-btn" href={s.href} target="_blank" rel="noreferrer" aria-label={s.label} title={s.label}>
                <SocialIcon label={s.label} />
              </a>
            ))}
          </div>
          {wa && (
            <a className="btn btn-main" href={wa} target="_blank" rel="noreferrer">
              Message on WhatsApp
            </a>
          )}
        </div>
        <form className="sheet form" onSubmit={onSubmit}>
          <fieldset>
            <legend>What is this about?</legend>
            <div className="pills">
              {reasons.map((r, i) => (
                <label key={r}>
                  <input type="radio" name="reason" checked={why === i} onChange={() => setWhy(i)} />
                  <span>{r}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <div className="two">
            <label className="field">
              Your name
              <input id="c-name" name="name" required maxLength={100} autoComplete="name" />
            </label>
            <label className="field">
              Email
              <input id="c-email" name="email" type="email" required maxLength={200} autoComplete="email" />
            </label>
          </div>
          <label className="field">
            Message
            <textarea id="c-message" name="message" required rows={4} maxLength={1500} />
          </label>
          <button className="btn btn-main" disabled={status === 'sending'}>
            {status === 'sending' ? 'Sending' : 'Send message'}
          </button>
          <SendResult status={status} message={message} />
        </form>
      </div>
    </section>
  )
}
