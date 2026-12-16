import { lazy, Suspense, useEffect, useState } from 'react'
import CommandPalette from './components/CommandPalette'
import Cursor from './components/Cursor'
import Nav from './components/Nav'
import Preloader from './components/Preloader'
import ScrollProgress from './components/ScrollProgress'
import Toast from './components/Toast'
import { getLenis, scramble, ScrollTrigger, startSmoothScroll } from './lib/motion'
import { useSiteStyle } from './lib/style'
import About from './sections/About'
import Contact from './sections/Contact'
import Credentials from './sections/Credentials'
import Experience from './sections/Experience'
import Footer from './sections/Footer'
import Hero from './sections/Hero'
import Marquee from './sections/Marquee'
import Now from './sections/Now'
import Projects from './sections/Projects'
import Skills from './sections/Skills'
import Work from './sections/Work'

// Each style has its own layout; the two alternatives load only when chosen.
const BentoLayout = lazy(() => import('./layouts/BentoLayout'))
const SplitLayout = lazy(() => import('./layouts/SplitLayout'))

export default function App() {
  const [ready, setReady] = useState(false)
  const style = useSiteStyle()

  // A new layout starts at the top, with scroll positions measured again.
  useEffect(() => {
    getLenis()?.scrollTo(0, { immediate: true })
    window.scrollTo(0, 0)
    requestAnimationFrame(() => ScrollTrigger.refresh())
  }, [style])

  useEffect(() => {
    startSmoothScroll()
    if (history.scrollRestoration) history.scrollRestoration = 'manual'
    window.scrollTo(0, 0)

    // Feed pointer position to every `.spot` card for its glow
    const onMove = (e: PointerEvent) => {
      const card = (e.target as HTMLElement).closest<HTMLElement>('.spot')
      if (!card) return
      const r = card.getBoundingClientRect()
      card.style.setProperty('--mx', `${e.clientX - r.left}px`)
      card.style.setProperty('--my', `${e.clientY - r.top}px`)
    }
    window.addEventListener('pointermove', onMove)

    // Links marked data-hover-scramble decode their text on hover
    const onOver = (e: PointerEvent) => {
      const el = (e.target as HTMLElement).closest<HTMLElement>('[data-hover-scramble]')
      if (!el || el.contains(e.relatedTarget as Node)) return
      el.dataset.text ??= el.textContent ?? ''
      scramble(el, el.dataset.text, 0.6)
    }
    window.addEventListener('pointerover', onOver)

    // Fonts change line lengths; re-measure scroll positions once they load
    document.fonts?.ready.then(() => ScrollTrigger.refresh())

    console.log(
      '%cp.%c  Hi there, fellow developer.\nPress Ctrl+K anywhere on this page. Source: github.com/Pushpendra20-BYTE',
      'font: italic 32px Georgia; color: #d4ff5a',
      'font: 13px monospace',
    )
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerover', onOver)
    }
  }, [])

  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-accent focus:px-4 focus:py-2 focus:text-accent-ink">
        Skip to content
      </a>
      <Preloader onDone={() => setReady(true)} />
      <ScrollProgress />
      {style === 'studio' ? (
        <>
          <Nav ready={ready} />
          <main id="main">
            <Hero ready={ready} />
            <Marquee />
            <About />
            <Work />
            <Experience />
            <Projects />
            <Skills />
            <Now />
            <Credentials />
            <Contact />
          </main>
          <Footer />
        </>
      ) : (
        <Suspense fallback={<div className="min-h-screen" />}>{style === 'aurora' ? <BentoLayout /> : <SplitLayout />}</Suspense>
      )}
      <CommandPalette />
      <Toast />
      <Cursor />
      <div className="grain" aria-hidden />
      {/* Backgrounds for the Aurora and Terminal styles (CSS shows the one in use) */}
      <div className="fx-aurora" aria-hidden>
        <span />
        <span />
        <span />
      </div>
      <div className="fx-terminal" aria-hidden />
    </>
  )
}
