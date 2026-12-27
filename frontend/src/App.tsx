import { useEffect } from 'react'
import Chat from './components/Chat'
import CommandPalette from './components/CommandPalette'
import Footer from './components/Footer'
import Header from './components/Header'
import Toast from './components/Toast'
import { projects } from './data/content'
import routes from './data/routes.json'
import Universe from './universe/Universe'
import { useRoute } from './lib/router'
import Freelance from './pages/Freelance'
import Home from './pages/Home'
import NotFound from './pages/NotFound'
import Portfolio from './pages/Portfolio'
import ProjectPage from './pages/ProjectPage'

function Page({ route }: { route: string }) {
  if (route === '') return <Home />
  if (route === 'freelance') return <Freelance />
  if (route === 'portfolio') return <Portfolio />
  const project = projects.find((p) => route === `work/${p.slug}`)
  return project ? <ProjectPage key={project.slug} project={project} /> : <NotFound />
}

export default function App() {
  const route = useRoute()

  useEffect(() => {
    document.title = routes.find((r) => r.path.replace(/\/$/, '') === route)?.title ?? 'Page not found | Pushpendra Singh Rathore'
  }, [route])

  // Cards light up under the pointer (see .card::after in index.css)
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const card = (e.target as Element).closest?.<HTMLElement>('.card, .door, .service, .steps li')
      if (!card) return
      const box = card.getBoundingClientRect()
      card.style.setProperty('--mx', `${e.clientX - box.left}px`)
      card.style.setProperty('--my', `${e.clientY - box.top}px`)
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [])

  // Arriving on a deep link such as /portfolio/#projects: the section exists only once React has rendered
  useEffect(() => {
    const id = window.location.hash.slice(1)
    if (id) document.getElementById(id)?.scrollIntoView()
  }, [])

  return (
    <>
      <a href="#main" className="skip">
        Skip to content
      </a>
      <Universe />
      <div className="lens" aria-hidden />
      <Header route={route} />
      <main id="main" tabIndex={-1}>
        <Page route={route} />
      </main>
      <Footer />
      <Chat route={route} />
      <CommandPalette />
      <Toast />
    </>
  )
}
