import { useState, type CSSProperties, type FormEvent } from 'react'
import { trades, ui, type Row, type Trade } from '../data/preview'
import { copy, whatsappLink } from '../lib/actions'
import { NAME_LENGTH, setLead, useLead } from '../lib/lead'
import { href, Link } from '../lib/router'
import { Copy } from './Icons'

type Lang = 'en' | 'hi'
const rupees = (n: number) => `₹${Math.round(n).toLocaleString('en-IN')}`
const sum = (rows: Row[]) => rows.reduce((t, r) => t + r.amount, 0)

/** A small working system. Keyed by trade, so choosing another kind of business starts it afresh. */
function MiniApp({ trade, name, lang, setLang }: { trade: Trade; name: string; lang: Lang; setLang: (l: Lang) => void }) {
  const [rows, setRows] = useState(trade.rows)
  const [open, setOpen] = useState<number | null>(null)
  const [reminder, setReminder] = useState<number | null>(null)
  const t = ui[lang]
  const business = name || t.yours
  const total = sum(rows)
  const received = sum(rows.filter((r) => r.paid))
  const doc = rows.find((r) => r.id === open)
  const late = rows.find((r) => r.id === reminder && !r.paid)

  const add = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const d = Object.fromEntries(new FormData(form)) as Record<string, string>
    const [who, what] = [d.who.trim(), d.what.trim()]
    if (!who || !what) return
    setRows((all) => [{ id: Math.max(-1, ...all.map((r) => r.id)) + 1, who, what, amount: Number(d.amount), paid: false }, ...all].slice(0, 5))
    form.reset()
    form.querySelector('input')?.focus()
  }
  const toggle = (id: number) => setRows((all) => all.map((r) => (r.id === id ? { ...r, paid: !r.paid } : r)))

  return (
    <div className="mini" lang={lang} role="group" aria-label={`Working preview for ${business}`}>
      <div className="mini-top">
        <strong>{business}</strong>
        <button type="button" lang={lang === 'en' ? 'hi' : 'en'} onClick={() => setLang(lang === 'en' ? 'hi' : 'en')}>
          {lang === 'en' ? 'हिन्दी में देखें' : 'View in English'}
        </button>
      </div>

      {doc ? (
        <div className="mini-doc">
          <p className="mini-doc-head">
            <strong>{business}</strong>
            <span>
              {trade.document[lang]} #{101 + doc.id}
            </span>
          </p>
          <dl>
            <div>
              <dt>{t.to}</dt>
              <dd>{doc.who}</dd>
            </div>
            <div>
              <dt>{trade.what[lang]}</dt>
              <dd>{doc.what}</dd>
            </div>
            {trade.gst && (
              <div>
                <dt>{t.gst}</dt>
                <dd>{rupees((doc.amount * 18) / 118)}</dd>
              </div>
            )}
            <div>
              <dt>{t.status}</dt>
              <dd>{doc.paid ? t.paid : t.pending}</dd>
            </div>
            <div className="mini-sum">
              <dt>{t.total}</dt>
              <dd>{rupees(doc.amount)}</dd>
            </div>
          </dl>
          <button type="button" className="mini-btn" onClick={() => setOpen(null)}>
            {t.back}
          </button>
        </div>
      ) : (
        <>
          <dl className="mini-stats" aria-live="polite">
            {(
              [
                [t.total, total],
                [t.received, received],
                [t.due, total - received],
              ] as const
            ).map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd key={v}>{rupees(v)}</dd>
              </div>
            ))}
          </dl>
          <div className="mini-bar" aria-hidden>
            <i style={{ width: `${total ? (received / total) * 100 : 0}%` }} />
          </div>
          <form className="mini-add" onSubmit={add}>
            <input name="who" required maxLength={24} placeholder={trade.who[lang]} aria-label={trade.who[lang]} autoComplete="off" />
            <input name="what" required maxLength={28} placeholder={trade.what[lang]} aria-label={trade.what[lang]} autoComplete="off" />
            <input name="amount" required type="number" min={1} max={9999999} inputMode="numeric" placeholder="₹" aria-label={t.amount} />
            <button className="mini-btn mini-main">{t.add}</button>
          </form>
          <p className="mini-title">{trade.entry[lang]}</p>
          <ul>
            {rows.map((r) => (
              <li key={r.id}>
                <span className="mini-who">
                  <strong>{r.who}</strong>
                  {r.what}
                </span>
                <span className="mini-amount">{rupees(r.amount)}</span>
                <button type="button" className="mini-state" aria-pressed={r.paid} aria-label={`${r.who}: ${t.paid}`} onClick={() => toggle(r.id)}>
                  {r.paid ? t.paid : t.pending}
                </button>
                <button type="button" className="mini-btn" aria-label={`${r.paid ? trade.document[lang] : t.remind}: ${r.who}`} onClick={() => (r.paid ? setOpen(r.id) : setReminder(r.id))}>
                  {r.paid ? trade.document[lang] : t.remind}
                </button>
              </li>
            ))}
          </ul>
          <div role="status">
            {late && (
              <p className="mini-chat" key={late.id}>
                {lang === 'en'
                  ? `Namaste ${late.who}, ${rupees(late.amount)} is due for ${late.what}. Thank you, ${business}`
                  : `नमस्ते ${late.who}, ${late.what} के ${rupees(late.amount)} बाकी हैं। धन्यवाद, ${business}`}
              </p>
            )}
          </div>
        </>
      )}
    </div>
  )
}

/** The visitor types a business name and gets a small working system made out to it. */
export default function Preview() {
  const { name, trade: id } = useLead()
  const [lang, setLang] = useState<Lang>('en')
  const trade = trades.find((t) => t.id === id) ?? trades[0]
  const clean = name.trim()
  const wa = whatsappLink(
    `Hi Pushpendra, I tried the preview on your website.\nBusiness: ${clean || '(name)'}\nType: ${trade.label}\nI would like software like this for my work.`,
  )
  const share = () => {
    const q = new URLSearchParams({ for: clean, type: trade.id })
    void copy(`${window.location.origin}${href('freelance/')}?${q}#yours`, 'Link copied')
  }

  return (
    <section id="yours" className="band yours" data-scene="planet:yours" data-side="1">
      <div className="wrap yours-grid">
        <div className="yours-text">
          <h2>{clean ? `${clean}, as software` : 'The next planet is yours'}</h2>
          <p className="lead">Type your business name and try the small system made for it. Add an entry, mark it paid, open the bill, switch it to Hindi.</p>
          <div className="form yours-form">
            <label className="field">
              Your business name
              <input id="y-name" maxLength={NAME_LENGTH} autoComplete="organization" value={name} onChange={(e) => setLead({ name: e.target.value })} />
            </label>
            <fieldset>
              <legend>What kind of business is it?</legend>
              <div className="pills">
                {trades.map((t) => (
                  <label key={t.id}>
                    <input type="radio" name="trade" checked={t.id === trade.id} onChange={() => setLead({ trade: t.id })} />
                    <span>{t.label}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          </div>
          <div className="actions">
            {wa && (
              <a className="btn btn-main" href={wa} target="_blank" rel="noreferrer">
                Ask for this on WhatsApp
              </a>
            )}
            <Link to="freelance/#plan" className="btn btn-line">
              Plan it in detail
            </Link>
            {clean && (
              <button type="button" className="btn btn-line" onClick={share}>
                <Copy /> Copy link to share
              </button>
            )}
          </div>
        </div>
        <div className="yours-app" style={{ '--mini': trade.ink } as CSSProperties}>
          <MiniApp key={trade.id} trade={trade} name={clean} lang={lang} setLang={setLang} />
          <p className="small">A sample with made-up entries. Nothing you type here is saved or sent. Yours would be built around your own work.</p>
        </div>
      </div>
    </section>
  )
}
