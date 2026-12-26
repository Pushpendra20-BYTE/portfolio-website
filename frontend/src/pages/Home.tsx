import Aurora from '../components/Aurora'
import Contact from '../components/Contact'
import { ArrowRight } from '../components/Icons'
import ProjectCard from '../components/ProjectCard'
import Showcase from '../components/Showcase'
import { profile, projects, statement, stats } from '../data/content'
import { Link } from '../lib/router'

const featured = ['hrms', 'stoksetu', 'vikaspath', 'ai-image-identifier'].map((s) => projects.find((p) => p.slug === s)!)

export default function Home() {
  return (
    <>
      <section className="hero">
        <Aurora />
        <div className="wrap hero-text">
          <p className="open">
            <i aria-hidden /> Open to freelance projects and full-time roles
          </p>
          <h1>I build software that runs your business.</h1>
          <p className="lead">
            I’m {profile.name}, a full stack developer in Indore. Business systems, websites and web apps, made with Java, Spring Boot and React.
          </p>
          <div className="actions">
            <Link to="freelance/" className="btn btn-main">
              Start a project
            </Link>
            <Link to="portfolio/" className="btn btn-line">
              View my portfolio
            </Link>
          </div>
        </div>
        <Showcase />
      </section>

      <section className="doors wrap" aria-label="Choose your path">
        <Link to="freelance/" className="door door-a">
          <h2>I need something built</h2>
          <p>For business owners and teams. See what I build, how a project runs, and plan yours in a minute.</p>
          <span className="more">
            Freelance services <ArrowRight />
          </span>
        </Link>
        <Link to="portfolio/" className="door door-b">
          <h2>I’m hiring a developer</h2>
          <p>For recruiters and engineering teams. My experience, architecture work, full stack and resume.</p>
          <span className="more">
            Portfolio and experience <ArrowRight />
          </span>
        </Link>
      </section>

      <section className="band">
        <div className="wrap">
          <div className="head">
            <h2>Selected work</h2>
            <Link to="portfolio/#projects" className="more">
              All {projects.length} projects <ArrowRight />
            </Link>
          </div>
          <div className="cards">
            {featured.map((p) => (
              <ProjectCard key={p.slug} p={p} />
            ))}
          </div>
        </div>
      </section>

      <section className="band tint">
        <div className="wrap about">
          <img src={profile.photo} alt={profile.name} width={413} height={531} loading="lazy" />
          <div>
            <h2>One developer, from the database to the last button</h2>
            <p className="lead">{statement}</p>
            <dl className="figures">
              {stats.slice(0, 4).map((s) => (
                <div key={s.label}>
                  <dt>{s.label}</dt>
                  <dd>
                    {s.value}
                    {s.suffix}
                  </dd>
                </div>
              ))}
            </dl>
            <p className="muted">From my internship on the StokSetu cloud ERP at InvenLogic.</p>
          </div>
        </div>
      </section>

      <Contact text="A project, a job or a question: write in Hindi or English, in as much or as little detail as you like." />
    </>
  )
}
