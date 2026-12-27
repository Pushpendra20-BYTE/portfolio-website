import { ArrowRight, ArrowUpRight, GitHub } from '../components/Icons'
import Architecture from '../components/Architecture'
import Shot from '../components/Shot'
import Window from '../components/Window'
import { projects, type Project } from '../data/content'
import { whatsappLink } from '../lib/actions'
import { Link } from '../lib/router'

export default function ProjectPage({ project: p }: { project: Project }) {
  const next = projects[(projects.indexOf(p) + 1) % projects.length]
  const wa = whatsappLink(`Hi Pushpendra, I saw ${p.title} on your website and need something similar.`)
  return (
    <>
      <article>
        <header className="project-head" data-scene={`planet:${p.slug}`} data-side="1">
          <div className="wrap">
          <Link to="portfolio/#projects" className="muted">
            All projects
          </Link>
          <h1>{p.title}</h1>
          <p className="lead">{p.text}</p>
          <p className="muted">
            {p.kind}, {p.year}
          </p>
          {(p.live || p.href) && (
            <div className="actions">
              {p.live && (
                <a href={p.live} target="_blank" rel="noreferrer" className="btn btn-main">
                  {p.liveLabel} <ArrowUpRight />
                </a>
              )}
              {p.href && (
                <a href={p.href} target="_blank" rel="noreferrer" className="btn btn-line">
                  <GitHub /> Source code
                </a>
              )}
            </div>
          )}
          </div>
        </header>
        {p.client && (
          <div className="band" data-scene={`planet:${p.slug}`} data-side="-1" data-dim="0.15">
            <div className="wrap doors swap">
              <section className="door">
                <h2>The problem</h2>
                <p>{p.client.problem}</p>
              </section>
              <section className="door">
                <h2>With this software</h2>
                <p>{p.client.change}</p>
              </section>
            </div>
          </div>
        )}
        <div className="project-shot" data-scene={`planet:${p.slug}`} data-side="-1" data-dim="0.3">
          <div className="wrap">
            {p.slug === 'stoksetu' ? <Architecture /> : <Window title={p.title}><Shot p={p} eager /></Window>}
          </div>
        </div>
        <div className="band" data-scene="deep" data-dim="0.25">
        <div className="wrap split even">
          <section>
            <h2>What it does</h2>
            <ul className="points">
              {p.details.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
          </section>
          <section>
            <h2>How it is built</h2>
            <ul className="points">
              {p.how.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
            <p className="stack">{p.stack.join(', ')}</p>
          </section>
        </div>
        </div>
        {p.client && wa && (
          <div className="wrap ask" data-scene="deep">
            <a className="btn btn-main" href={wa} target="_blank" rel="noreferrer">
              Ask for something like this on WhatsApp
            </a>
          </div>
        )}
      </article>
      <section className="wrap band" aria-label="Where next" data-scene={`planet:${next.slug}`} data-side="0" data-dim="0.2">
        <div className="doors">
        <Link to="freelance/#plan" className="door">
          <h2>Need something like this?</h2>
          <span className="more">
            Plan your project <ArrowRight />
          </span>
        </Link>
        <Link to={`work/${next.slug}/`} className="door">
          <h2>Next: {next.title}</h2>
          <span className="more">
            {next.kind} <ArrowRight />
          </span>
        </Link>
        </div>
      </section>
    </>
  )
}
