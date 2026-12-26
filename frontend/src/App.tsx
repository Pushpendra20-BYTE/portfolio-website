import { useEffect } from 'react'
import CommandPalette from './components/CommandPalette'
import Footer from './components/Footer'
import Header from './components/Header'
import Toast from './components/Toast'
import { projects } from './data/content'
import routes from './data/routes.json'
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
      <Header route={route} />
      <main id="main" tabIndex={-1}>
        <Page route={route} />
      </main>
      <Footer />
      <CommandPalette />
      <Toast />
    </>
  )
}
