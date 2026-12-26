import { ArrowRight, ArrowUpRight, GitHub } from '../components/Icons'
import Architecture from '../components/Architecture'
import Shot from '../components/Shot'
import { projects, type Project } from '../data/content'
import { Link } from '../lib/router'

export default function ProjectPage({ project: p }: { project: Project }) {
  const next = projects[(projects.indexOf(p) + 1) % projects.length]
  return (
    <>
      <article>
        <header className="wrap project-head">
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
                <a href={p.live} target="_blank" rel="noreferrer" className="btn btn-red">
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
        </header>
        <div className="project-shot">
          <div className="wrap">
            {p.slug === 'stoksetu' ? <Architecture /> : <Shot p={p} eager />}
          </div>
        </div>
        <div className="wrap band split even">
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
      </article>
      <section className="doors" aria-label="Where next">
        <Link to="freelance/#plan" className="door door-red">
          <h2>Need something like this?</h2>
          <span className="more">
            Plan your project <ArrowRight />
          </span>
        </Link>
        <Link to={`work/${next.slug}/`} className="door door-dark">
          <h2>Next: {next.title}</h2>
          <span className="more">
            {next.kind} <ArrowRight />
          </span>
        </Link>
      </section>
    </>
  )
}
