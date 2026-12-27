import Contact from '../components/Contact'
import { ArrowRight } from '../components/Icons'
import Intro from '../components/Intro'
import Preview from '../components/Preview'
import Rail from '../components/Rail'
import Shot from '../components/Shot'
import Window from '../components/Window'
import { profile, projects, skills, statement, stats } from '../data/content'
import { Link } from '../lib/router'

const stops = [
  { slug: 'hrms', line: 'Attendance by face or QR, leave, and salary worked out daily. In Hindi and English.' },
  { slug: 'stoksetu', line: 'Stock, sales, accounts and GST. Its eleven moons are its eleven services.' },
  { slug: 'ai-image-identifier', line: 'Describes any photo and answers questions about it, inside your browser.' },
  { slug: 'vikaspath', line: 'A live website an NGO updates by itself.' },
]
const bySlug = (slug: string) => projects.find((p) => p.slug === slug)!

export default function Home() {
  return (
    <>
      <Intro />
      <Rail />
      <section id="universe" className="panel panel-center" data-scene="galaxy">
        <div className="scene-text">
          <h1>I build software that runs your business</h1>
          <p className="lead">
            {profile.name}, full stack developer in Indore. Business systems, websites and web apps with Java, Spring Boot and React.
          </p>
          <div className="actions">
            <Link to="#yours" className="btn btn-main">
              See your business as software
            </Link>
            <Link to="portfolio/" className="btn btn-line">
              View my portfolio
            </Link>
          </div>
        </div>
        <p className="scroll-hint" aria-hidden>
          Scroll to travel
        </p>
      </section>

      <section id="solar" className="panel panel-top" data-scene="solar">
        <div className="scene-text">
          <h2>Every planet is a project</h2>
          <p className="lead">Seven things I have built, in orbit. Pick one, or keep travelling.</p>
        </div>
        <div className="planet-tags">
          {projects.map((p) => (
            <Link key={p.slug} to={`work/${p.slug}/`} data-planet={p.slug}>
              {p.title}
            </Link>
          ))}
        </div>
      </section>

      {stops.map(({ slug, line }, i) => {
        const p = bySlug(slug)
        const side = i % 2 ? -1 : 1
        return (
          <section key={slug} className={`panel stop ${side > 0 ? 'stop-left' : 'stop-right'}`} data-scene={`planet:${slug}`} data-side={side}>
            <article className="stop-card">
              <Window title={p.title}>
                <Shot p={p} />
              </Window>
              <h2>{p.title}</h2>
              <p>{line}</p>
              <p className="card-links">
                <Link to={`work/${slug}/`}>Explore</Link>
                {p.live && (
                  <a href={p.live} target="_blank" rel="noreferrer">
                    {p.liveLabel}
                  </a>
                )}
              </p>
            </article>
          </section>
        )
      })}

      <Preview />

      <section id="air" className="panel panel-center" data-scene="air">
        <div className="scene-text">
          <h2>Where would you like to land?</h2>
          <div className="doors">
            <Link to="freelance/" className="door">
              <h3>I need something built</h3>
              <p>See what I build, how a project runs, and plan yours in a minute.</p>
              <span className="more">
                Freelance services <ArrowRight />
              </span>
            </Link>
            <Link to="portfolio/" className="door">
              <h3>I’m hiring a developer</h3>
              <p>My experience, architecture work, full stack and resume.</p>
              <span className="more">
                Portfolio and experience <ArrowRight />
              </span>
            </Link>
          </div>
        </div>
      </section>

      <section id="water" className="panel panel-center" data-scene="ocean">
        <div className="about">
          <img src={profile.photo} alt={profile.name} width={413} height={531} loading="lazy" />
          <div>
            <h2>One developer, from the surface to the sea bed</h2>
            <p className="lead">{statement}</p>
          </div>
        </div>
      </section>

      <section className="panel panel-center" data-scene="deep">
        <div className="scene-text">
          <h2>What lies underneath</h2>
          <dl className="figures">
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
          <p className="muted small">From my internship on the StokSetu cloud ERP at InvenLogic.</p>
          <p className="depth-stack">
            {skills
              .slice(0, 5)
              .flatMap((g) => g.items.slice(0, 4))
              .filter((x, i, all) => all.indexOf(x) === i)
              .join(', ')}
          </p>
        </div>
      </section>

      <section id="dust" className="panel panel-center" data-scene="finale">
        <h2 className="sand">Let’s build</h2>
      </section>

      <Contact title="From dust to something real" text="A project, a job or a question: write in Hindi or English, in as much or as little detail as you like." />
    </>
  )
}
