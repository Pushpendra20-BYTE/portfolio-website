import { useState, type FormEvent } from 'react'
import { planner, services } from '../data/content'
import { trades } from '../data/preview'
import { asText, copy, send, whatsappLink, type Message, type SendStatus } from '../lib/actions'
import { NAME_LENGTH, setLead, useLead } from '../lib/lead'
import { SendResult } from './Contact'
import { Copy } from './Icons'

/** Turns a few choices into a written brief, shown live beside the form. */
export default function Planner({ kind, setKind }: { kind: string; setKind: (id: string) => void }) {
  const lead = useLead()
  const business = lead.name.trim()
  const [needs, setNeeds] = useState<string[]>([])
  const [when, setWhen] = useState('')
  const [budget, setBudget] = useState('')
  const [about, setAbout] = useState('')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState<SendStatus>('idle')
  const [sent, setSent] = useState<Message | null>(null)

  const title = services.find((s) => s.id === kind)?.title ?? ''
  const rows: [string, string][] = [
    ['Project', title],
    ['Business', business && `${business} (${trades.find((t) => t.id === lead.trade)?.label})`],
    ['Needs', needs.join(', ')],
    ['Start', when],
    ['Budget', budget.trim()],
    ['About', about.trim()],
  ]
  const brief: Message = {
    name: name.trim(),
    email: email.trim(),
    subject: `Project brief: ${title || 'new project'}`,
    message: rows
      .filter(([, v]) => v)
      .map(([k, v]) => `${k}: ${v}`)
      .join('\n'),
  }
  const toggle = (n: string) => setNeeds((all) => (all.includes(n) ? all.filter((x) => x !== n) : [...all, n]))
  const wa = whatsappLink(asText(brief).trim() || 'Hi Pushpendra, I would like to discuss a project.')

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setSent(brief)
    setStatus('sending')
    setStatus(await send(brief))
  }

  return (
    <form className="planner" onSubmit={onSubmit}>
      <div className="form">
        <fieldset>
          <legend>What do you need?</legend>
          <div className="pills">
            {services.map((s) => (
              <label key={s.id}>
                <input type="radio" name="kind" required checked={kind === s.id} onChange={() => setKind(s.id)} />
                <span>{s.title}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend>Should it include any of these?</legend>
          <div className="pills">
            {planner.needs.map((n) => (
              <label key={n}>
                <input type="checkbox" checked={needs.includes(n)} onChange={() => toggle(n)} />
                <span>{n}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend>When would you like to start?</legend>
          <div className="pills">
            {planner.when.map((w) => (
              <label key={w}>
                <input type="radio" name="when" checked={when === w} onChange={() => setWhen(w)} />
                <span>{w}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <label className="field">
          What problem should it solve?
          <textarea id="p-about" rows={3} maxLength={1000} value={about} onChange={(e) => setAbout(e.target.value)} />
        </label>
        <label className="field">
          Business name
          <input id="p-business" maxLength={NAME_LENGTH} autoComplete="organization" value={lead.name} onChange={(e) => setLead({ name: e.target.value })} />
        </label>
        <label className="field">
          Budget, if you have one in mind
          <input id="p-budget" maxLength={80} value={budget} onChange={(e) => setBudget(e.target.value)} />
        </label>
        <div className="two">
          <label className="field">
            Your name, for email
            <input id="p-name" required maxLength={100} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
          </label>
          <label className="field">
            Your email
            <input id="p-email" type="email" required maxLength={200} autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </label>
        </div>
      </div>

      <aside className="slip" aria-label="Your brief so far">
        <h3>Your brief</h3>
        <dl>
          {rows.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v || <span className="blank">Not filled in yet</span>}</dd>
            </div>
          ))}
        </dl>
        {wa && (
          <a className="btn btn-main" href={wa} target="_blank" rel="noreferrer">
            Send on WhatsApp
          </a>
        )}
        <button className={wa ? 'btn btn-line' : 'btn btn-main'} disabled={status === 'sending'}>
          {status === 'sending' ? 'Sending' : 'Send brief by email'}
        </button>
        <button type="button" className="btn btn-line" onClick={() => void copy(brief.message ? asText(brief).trim() : 'Project brief', 'Brief copied')}>
          <Copy /> Copy it
        </button>
        <SendResult status={status} message={sent} />
      </aside>
    </form>
  )
}
