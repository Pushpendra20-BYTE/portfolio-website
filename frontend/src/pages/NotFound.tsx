import { Link } from '../lib/router'

export default function NotFound() {
  return (
    <section className="wrap project-head" data-scene="galaxy">
      <h1>Lost in space</h1>
      <p className="lead">This page doesn’t exist. The address may have changed, or the link has a typo.</p>
      <div className="actions">
        <Link to="" className="btn btn-main">
          Go to the home page
        </Link>
        <Link to="portfolio/#projects" className="btn btn-line">
          See all projects
        </Link>
      </div>
    </section>
  )
}
