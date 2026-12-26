import { Link } from '../lib/router'

export default function NotFound() {
  return (
    <section className="wrap project-head">
      <h1>This page isn’t in the ledger.</h1>
      <p className="lead">The address may have changed, or the link has a typo.</p>
      <div className="actions">
        <Link to="" className="btn btn-red">
          Go to the home page
        </Link>
        <Link to="portfolio/#projects" className="btn btn-line">
          See all projects
        </Link>
      </div>
    </section>
  )
}
