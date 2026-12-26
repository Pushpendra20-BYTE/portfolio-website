import { profile, socials } from '../data/content'
import { Link } from '../lib/router'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="wrap footer-grid">
        <div>
          <p className="footer-name">{profile.name}</p>
          <p>
            {profile.role}. {profile.location}.
          </p>
          <a href={`mailto:${profile.email}`}>{profile.email}</a>
        </div>
        <nav aria-label="Site">
          <Link to="">Home</Link>
          <Link to="freelance/">Freelance</Link>
          <Link to="portfolio/">Portfolio</Link>
          <a href={profile.resume} target="_blank" rel="noreferrer">
            Resume (PDF)
          </a>
        </nav>
        <nav aria-label="Profiles">
          {socials.map((s) => (
            <a key={s.label} href={s.href} target="_blank" rel="noreferrer">
              {s.label}
            </a>
          ))}
        </nav>
      </div>
    </footer>
  )
}
