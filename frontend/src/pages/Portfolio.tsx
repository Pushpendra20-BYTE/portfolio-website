import Architecture from '../components/Architecture'
import Contact from '../components/Contact'
import { ArrowRight, ArrowUpRight, Download } from '../components/Icons'
import { Clock, Repos } from '../components/Now'
import ProjectCard from '../components/ProjectCard'
import { certificates, education, erp, experience, profile, projects, skills, stats } from '../data/content'
import { Link } from '../lib/router'

const sections = [
  ['experience', 'Experience'],
  ['work', 'StokSetu ERP'],
  ['projects', 'Projects'],
  ['skills', 'Skills'],
  ['education', 'Education'],
]

export default function Portfolio() {
  return (
    <>
      <section id="about" className="profile-hero" data-scene="galaxy" data-side="1" data-dim="0.1">
        <div className="wrap profile">
        <div>
          <h1>{profile.role}</h1>
          <p className="lead">{profile.intro}</p>
          <div className="actions">
            <a href={profile.resume} target="_blank" rel="noreferrer" className="btn btn-main">
              <Download /> Resume
            </a>
            <Link to="#contact" className="btn btn-line">
              Contact me
            </Link>
          </div>
          <p className="open">
            <i aria-hidden /> Open to full-time Java, Spring Boot and Full Stack roles
          </p>
        </div>
        <figure className="portrait">
          <img src={profile.photo} alt={profile.name} width={413} height={531} />
          <figcaption>
            <strong>{profile.name}</strong>
            {profile.location}
            <Clock />
          </figcaption>
        </figure>
        </div>
      </section>

      <nav className="jump" aria-label="On this page">
        <div className="wrap">
          {sections.map(([id, label]) => (
            <Link key={id} to={`#${id}`}>
              {label}
            </Link>
          ))}
        </div>
      </nav>

      <section id="experience" className="band" data-scene="solar" data-dim="0.7">
        <div className="wrap">
          <h2>Experience</h2>
          {experience.map((j) => (
            <article key={j.company} className="job">
              <div>
                <h3>{j.role}</h3>
                <p>{j.company}</p>
                <p className="muted">
                  {j.period}
                  <br />
                  {j.place}
                </p>
              </div>
              <div>
                <p className="job-sum">{j.summary}</p>
                <ul>
                  {j.points.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
                <p className="stack">{j.stack.join(', ')}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section id="work" className="band" data-scene="planet:stoksetu" data-side="1" data-dim="0.62">
        <div className="wrap">
          <h2>
            {erp.title}: {erp.subtitle}
          </h2>
          <p className="lead">{erp.blurb}</p>
          <dl className="figures figures-6">
            {stats.map((s) => (
              <div key={s.label}>
                <dt>{s.label}</dt>
                <dd>
                  {s.value}
                  {s.suffix}
                </dd>
              </div>
            ))}
          </dl>
          <Architecture />
          <ul className="features">
            {erp.features.map((f) => (
              <li key={f.title}>
                <h3>{f.title}</h3>
                <p>{f.text}</p>
              </li>
            ))}
          </ul>
          <p>
            <strong>Modules:</strong> {erp.modules.join(', ')}
            <br />
            <strong>Built with:</strong> {erp.stack.join(', ')}
          </p>
          <Link to="work/stoksetu/" className="more">
            Read how it is built <ArrowRight />
          </Link>
        </div>
      </section>

      <section id="projects" className="band" data-scene="air" data-dim="0.45">
        <div className="wrap">
          <h2>Projects</h2>
          <div className="cards">
            {projects.map((p) => (
              <ProjectCard key={p.slug} p={p} />
            ))}
            <Repos />
          </div>
        </div>
      </section>

      <section id="skills" className="band" data-scene="ocean" data-dim="0.4">
        <div className="wrap">
          <h2>Skills</h2>
          <dl className="skills">
            {skills.map((s) => (
              <div key={s.group}>
                <dt>{s.group}</dt>
                <dd>{s.items.join(', ')}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section id="education" className="band" data-scene="deep" data-dim="0.2">
        <div className="wrap split even">
          <div>
            <h2>Education</h2>
            <ul className="records">
              {education.map((e) => (
                <li key={e.title}>
                  <h3>{e.title}</h3>
                  <p>{e.place}</p>
                  <p className="muted">{[e.period, e.note].filter(Boolean).join(', ')}</p>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2>Certificates</h2>
            <ul className="records">
              {certificates.map((c) => (
                <li key={c.title}>
                  <h3>
                    {c.href ? (
                      <a href={c.href} target="_blank" rel="noreferrer">
                        {c.title} <ArrowUpRight />
                      </a>
                    ) : (
                      c.title
                    )}
                  </h3>
                  <p className="muted">{c.issuer}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <Contact
        reason={1}
        title="Hiring? Let’s talk."
        text="I’m looking for full-time Java / Spring Boot and Full Stack roles. Have a role, a project or a question? My inbox is open."
      />
    </>
  )
}
