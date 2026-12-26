import type { Project } from '../data/content'
import { Link } from '../lib/router'
import Shot from './Shot'

export default function ProjectCard({ p }: { p: Project }) {
  return (
    <article className="card">
      <Link to={`work/${p.slug}/`} className="card-shot" tabIndex={-1} aria-hidden>
        <Shot p={p} />
      </Link>
      <h3>
        <Link to={`work/${p.slug}/`}>{p.title}</Link>
      </h3>
      <p className="muted">{p.kind}</p>
      <p>{p.text}</p>
      <p className="card-links">
        <Link to={`work/${p.slug}/`}>How it works</Link>
        {p.live && (
          <a href={p.live} target="_blank" rel="noreferrer">
            {p.liveLabel}
          </a>
        )}
        {p.href && (
          <a href={p.href} target="_blank" rel="noreferrer">
            Source code
          </a>
        )}
      </p>
    </article>
  )
}
