import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import Button from '../components/Button'
import { ArrowDown, ArrowUpRight, Download } from '../components/Icons'
import { profile } from '../data/content'
import { finePointer, gsap, reducedMotion, scrollToTarget, SplitText, useGSAP } from '../lib/motion'
import { useSiteStyle } from '../lib/style'

const HeroCanvas = lazy(() => import('../three/HeroCanvas'))

function webglOK() {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}

export default function Hero({ ready }: { ready: boolean }) {
  const root = useRef<HTMLElement>(null)
  const [visible, setVisible] = useState(true)
  const [gl] = useState(webglOK)
  const [roleIndex, setRoleIndex] = useState(0)
  // The WebGL field belongs to the Studio style; the others draw their own backgrounds.
  const studio = useSiteStyle() === 'studio'

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting))
    if (root.current) io.observe(root.current)
    return () => io.disconnect()
  }, [])

  // Rotate the role line every few seconds
  useEffect(() => {
    if (!ready || reducedMotion()) return
    const t = setInterval(() => setRoleIndex((i) => (i + 1) % profile.roles.length), 2600)
    return () => clearInterval(t)
  }, [ready])

  useGSAP(
    () => {
      if (!ready) return
      const split = new SplitText('[data-name]', { type: 'chars', charsClass: 'inline-block will-change-transform' })
      const tl = gsap.timeline({ delay: 0.15 })
      tl.from('[data-canvas]', { opacity: 0, scale: 1.15, duration: 2.4, ease: 'power2.out' }, 0)
        .from(split.chars, { yPercent: 115, rotate: 8, stagger: 0.028, duration: 1.4 }, 0.1)
        .from('[data-up]', { y: 40, opacity: 0, stagger: 0.08, duration: 1.2 }, 0.6)
        .from('[data-line]', { scaleX: 0, transformOrigin: 'left', duration: 1.6, ease: 'expo.inOut' }, 0.4)

      // Leaving the hero: name drifts up and blurs, background dims
      gsap.to('[data-name-wrap]', {
        yPercent: -35,
        opacity: 0.15,
        filter: 'blur(6px)',
        ease: 'none',
        scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true },
      })
      gsap.to('[data-canvas]', {
        opacity: 0.25,
        ease: 'none',
        scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true },
      })

      // Letters of the first name thicken as the pointer comes near (variable font weight)
      let removeHover = () => {}
      if (finePointer() && !reducedMotion() && window.matchMedia('(min-width: 1024px)').matches) {
        const chars = split.chars.filter((c) => !c.closest('.serif')) as HTMLElement[]
        const setters = chars.map((c) => gsap.quickTo(c, 'fontWeight', { duration: 0.7, ease: 'power3.out' }))
        const onMove = (e: PointerEvent) => {
          chars.forEach((c, i) => {
            const r = c.getBoundingClientRect()
            const d = Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2))
            setters[i](Math.round(500 + 380 * Math.max(0, 1 - d / 280)))
          })
        }
        window.addEventListener('pointermove', onMove)
        removeHover = () => window.removeEventListener('pointermove', onMove)
      }
      return () => {
        removeHover()
        split.revert()
      }
    },
    { scope: root, dependencies: [ready] },
  )

  return (
    <section ref={root} id="home" className="relative flex min-h-[100svh] flex-col overflow-hidden" aria-label="Introduction">
      <div data-canvas className="absolute inset-0">
        {studio && gl && !reducedMotion() ? (
          <Suspense fallback={null}>
            <HeroCanvas active={visible} />
          </Suspense>
        ) : (
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_30%,var(--glow),transparent_60%)]" />
        )}
        {/* Scrim so the text stays readable over the moving field */}
        <div className="absolute inset-0 bg-gradient-to-t from-bg via-bg/55 to-transparent md:bg-gradient-to-r md:from-bg/70 md:via-bg/20 md:to-transparent" />
      </div>

      <div className="hero-inner container-x relative z-10 flex flex-1 flex-col justify-end pb-10 pt-32">
        <div className="hero-top mb-10 flex flex-wrap items-center justify-between gap-4">
          <div data-up className="chip !border-accent/40 !text-fg">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
            </span>
            Open to full-time roles
          </div>
          <div data-up className="label hidden sm:block">
            Software Developer · building StokSetu
          </div>
        </div>

        <p data-up className="term-only mb-4 font-mono text-sm text-accent" aria-hidden>
          <span className="text-fg-3">~/pushpendra</span> $ whoami
        </p>
        <h1 data-name-wrap className="hero-name display select-none text-[clamp(3rem,min(13.5vw,26svh),14rem)]">
          <span className="line-mask">
            <span data-name>Pushpendra</span>
          </span>
          <span className="line-mask">
            <span data-name className="serif italic text-fg-2">
              Singh&nbsp;Rathore
            </span>
          </span>
        </h1>

        <div data-line className="my-8 h-px w-full bg-line-2" />

        <div className="hero-meta grid items-end gap-8 md:grid-cols-12">
          <div className="md:col-span-4">
            <p data-up className="label mb-2">
              Currently
            </p>
            <div data-up className="relative h-[1.3em] overflow-hidden text-xl font-medium md:text-2xl" aria-live="polite">
              {profile.roles.map((r, i) => (
                <span
                  key={r}
                  className="absolute left-0 top-0 whitespace-nowrap transition-all duration-700 ease-expo"
                  style={{
                    transform: `translateY(${i === roleIndex ? 0 : i < roleIndex ? -110 : 110}%)`,
                    opacity: i === roleIndex ? 1 : 0,
                  }}
                  aria-hidden={i !== roleIndex}
                >
                  {r}
                </span>
              ))}
            </div>
          </div>
          <p data-up className="max-w-md text-[15px] leading-relaxed text-fg-2 md:col-span-5">
            {profile.intro}
          </p>
          <div data-up className="flex flex-wrap gap-3 md:col-span-3 md:justify-end">
            <Button href={profile.resume} target="_blank" rel="noreferrer" icon={<Download width={16} height={16} />}>
              Resume
            </Button>
            <Button
              variant="ghost"
              href="#contact"
              onClick={(e) => {
                e.preventDefault()
                scrollToTarget('#contact')
              }}
              icon={<ArrowUpRight width={16} height={16} />}
            >
              Let’s talk
            </Button>
          </div>
        </div>

        <button
          data-up
          onClick={() => scrollToTarget('#about')}
          className="group mt-12 flex items-center gap-3 self-start text-fg-3 transition-colors hover:text-fg"
          aria-label="Scroll to about"
        >
          <span className="grid h-10 w-10 place-items-center overflow-hidden rounded-full border border-line-2">
            <ArrowDown width={16} height={16} className="animate-[bounce_2s_infinite]" />
          </span>
          <span className="label">Scroll to explore</span>
        </button>
      </div>
    </section>
  )
}
