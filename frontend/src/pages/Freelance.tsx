import { useState } from 'react'
import { ArrowRight, Check } from '../components/Icons'
import Planner from '../components/Planner'
import Preview from '../components/Preview'
import Shot from '../components/Shot'
import Window from '../components/Window'
import { assurances, faqs, process as steps, profile, projects, reviews, services } from '../data/content'
import { go, Link } from '../lib/router'

const find = (slug: string) => projects.find((p) => p.slug === slug)!

export default function Freelance() {
  const [kind, setKind] = useState('')
  const [open, setOpen] = useState(services[0].id)

  const plan = (id: string) => {
    setKind(id)
    go('#plan')
  }

  return (
    <>
      <section className="band page-hero" data-scene="air" data-dim="0.34">
        <div className="wrap page-hero-grid">
          <div>
          <h1>Software made for the way your business already works.</h1>
          <p className="lead">
            Tell me how you work today, on paper, in Excel or on WhatsApp. I design it, build it, put it online and teach your team to use it. You deal with one person throughout: me.
          </p>
          <div className="actions">
            <Link to="#yours" className="btn btn-main">
              See it with your name on it
            </Link>
            <a href={find('hrms').live} target="_blank" rel="noreferrer" className="btn btn-line">
              Try a system I built
            </a>
          </div>
          <ul className="ticks assure">
            {assurances.map((x) => (
              <li key={x}>
                <Check /> {x}
              </li>
            ))}
          </ul>
          </div>
          <div className="stack-3d" aria-hidden>
            <Window title="VikasPath NGO">
              <Shot p={find('vikaspath')} eager />
            </Window>
            <Window title="HRMS">
              <Shot p={find('hrms')} eager />
            </Window>
          </div>
        </div>
      </section>

      <Preview />

      <section id="services" className="band" data-scene="ocean" data-dim="0.35">
        <div className="wrap">
          <h2>What I can build for you</h2>
          <div className="services">
            {services.map((s) => {
              const on = open === s.id
              return (
                <article key={s.id} className="service" data-open={on}>
                  <h3>
                    <button aria-expanded={on} aria-controls={`s-${s.id}`} onClick={() => setOpen(on ? '' : s.id)}>
                      {s.title}
                      <i aria-hidden />
                    </button>
                  </h3>
                  <div id={`s-${s.id}`} className="service-body" hidden={!on}>
                    <div>
                      <p className="lead">{s.text}</p>
                      {s.price && <p className="price">{s.price}</p>}
                      <ul className="ticks">
                        {s.includes.map((x) => (
                          <li key={x}>
                            <Check /> {x}
                          </li>
                        ))}
                      </ul>
                      <button className="btn btn-main" onClick={() => plan(s.id)}>
                        Plan this
                      </button>
                    </div>
                    <div className="proofs">
                      {s.proof.map((pr) => (
                        <Link key={pr.slug} to={`work/${pr.slug}/`} className="proof">
                          <Shot p={find(pr.slug)} />
                          <span>
                            <strong>{find(pr.slug).title}</strong>
                            {pr.note}
                          </span>
                        </Link>
                      ))}
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        </div>
      </section>

      <section id="process" className="band" data-scene="deep">
        <div className="wrap">
          <h2>How a project runs</h2>
          <ol className="steps">
            {steps.map((s) => (
              <li key={s.title}>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {reviews.length > 0 && (
        <section className="band" data-scene="deep">
          <div className="wrap">
            <h2>What clients say</h2>
            <div className="cards">
              {reviews.map((r) => (
                <figure key={r.name} className="points">
                  <blockquote>{r.text}</blockquote>
                  <figcaption className="muted">
                    {r.name}, {r.business}
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      <section id="plan" className="band" data-scene="dust" data-dim="0.5">
        <div className="wrap">
          <h2>Plan your project</h2>
          <p className="lead">Pick what fits and your brief writes itself. Send it on WhatsApp, or by email.</p>
          <Planner kind={kind} setKind={setKind} />
        </div>
      </section>

      <section id="faq" className="band" data-scene="galaxy" data-dim="0.3">
        <div className="wrap split">
          <div>
            <h2>Before you ask</h2>
            <p className="lead">
              Something else on your mind? Write to <a href={`mailto:${profile.email}`}>{profile.email}</a>.
            </p>
            <Link to="portfolio/" className="more">
              Read my full background <ArrowRight />
            </Link>
          </div>
          <div className="faqs">
            {faqs.map((f) => (
              <details key={f.q}>
                <summary>
                  {f.q}
                  <i aria-hidden />
                </summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
