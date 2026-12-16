import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ArrowUpRight, Close, GitHub } from '../components/Icons'
import Magnetic from '../components/Magnetic'
import SectionHead from '../components/SectionHead'
import { projects, type Project } from '../data/content'
import { finePointer, Flip, gsap, lockScroll, reducedMotion, useGSAP } from '../lib/motion'

export function Art({ p, i, big = false }: { p: Project; i: number; big?: boolean }) {
  const initials = p.title
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
  return (
    <div className="absolute inset-0 overflow-hidden" aria-hidden>
      <div
        data-art
        className="absolute -inset-[20%]"
        style={{
          background: `radial-gradient(60% 60% at ${30 + i * 12}% 30%, hsl(${p.hue} 90% 60% / 0.55), transparent 60%),
                       radial-gradient(50% 50% at 80% 85%, hsl(${p.hue + 60} 80% 55% / 0.35), transparent 60%),
                       #17171b`,
        }}
      />
      <div
        className="absolute inset-0 opacity-40"
        style={{
          backgroundImage: 'linear-gradient(rgba(255,255,255,.08) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.08) 1px, transparent 1px)',
          backgroundSize: big ? '64px 64px' : '40px 40px',
          maskImage: 'radial-gradient(circle at 50% 50%, black, transparent 75%)',
        }}
      />
      {p.image ? (
        <img
          data-shot
          src={p.image}
          alt=""
          loading="lazy"
          className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-xl border border-white/10 shadow-2xl shadow-black/50 ${
            big ? 'h-[78%] w-auto max-w-[80%] object-contain' : 'w-[72%] transition-transform duration-700 ease-expo group-hover:scale-[1.04]'
          }`}
        />
      ) : (
        <span
          data-shot
          className={`serif absolute inset-0 grid place-items-center italic leading-none text-white/85 mix-blend-overlay ${
            big ? 'text-[clamp(8rem,22vw,22rem)]' : 'text-[clamp(6rem,14vw,13rem)]'
          }`}
        >
          {initials}
        </span>
      )}
    </div>
  )
}

function Card({ p, i, onOpen, hidden }: { p: Project; i: number; onOpen: (i: number) => void; hidden: boolean }) {
  const ref = useRef<HTMLElement>(null)

  const onMove = (e: React.PointerEvent) => {
    if (!finePointer() || reducedMotion() || !ref.current) return
    const r = ref.current.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width - 0.5
    const y = (e.clientY - r.top) / r.height - 0.5
    gsap.to(ref.current.querySelector('[data-tilt]'), { rotateY: x * 10, rotateX: -y * 10, duration: 0.6, ease: 'power3.out' })
    gsap.to(ref.current.querySelector('[data-shot]'), { x: x * 24, y: y * 24, duration: 0.8, ease: 'power3.out' })
  }
  const reset = (fast = false) => {
    if (!ref.current) return
    const d = fast ? 0 : 1
    gsap.to(ref.current.querySelector('[data-tilt]'), { rotateY: 0, rotateX: 0, duration: d, ease: 'elastic.out(1, 0.5)' })
    gsap.to(ref.current.querySelector('[data-shot]'), { x: 0, y: 0, duration: d, ease: 'elastic.out(1, 0.5)' })
  }

  const url = p.live ?? p.href
  return (
    <article
      ref={ref}
      data-card
      className="group w-full shrink-0 lg:w-[min(46vw,620px)] 2xl:w-[min(36vw,680px)]"
      onPointerMove={onMove}
      onPointerLeave={() => reset()}
      style={{ perspective: 1200 }}
    >
      {/* The artwork opens the project itself (live first, else source); private work opens its case study */}
      <Wrap
        url={url}
        label={url ? `Open ${p.title}${p.live ? ` — ${p.liveLabel ?? 'live'}` : ' on GitHub'}` : `Open case study: ${p.title}`}
        onClick={() => {
          reset(true)
          if (!url) onOpen(i)
        }}
      >
        <div data-tilt className="relative will-change-transform" style={{ transformStyle: 'preserve-3d' }}>
          <div
            data-flip-id={`project-${i}`}
            className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-line"
            style={{ visibility: hidden ? 'hidden' : 'visible' }}
          >
            <Art p={p} i={i} />
          </div>
          <span className="chip pointer-events-none absolute left-5 top-5 !border-white/20 !bg-black/30 !text-white/90 backdrop-blur-md">
            {p.kind}
          </span>
          <span className="pointer-events-none absolute right-5 top-5 grid h-11 w-11 place-items-center rounded-full bg-white text-black opacity-0 transition-all duration-500 ease-expo group-hover:rotate-45 group-hover:opacity-100 max-lg:opacity-100">
            <ArrowUpRight />
          </span>
        </div>
      </Wrap>
      <div className="mt-6 flex items-start justify-between gap-6">
        <div>
          <h3 className="text-2xl font-medium tracking-tight lg:text-3xl">{p.title}</h3>
          <p className="mt-2 max-w-md text-[15px] leading-relaxed text-fg-2">{p.text}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {p.stack.slice(0, 5).map((s) => (
              <span key={s} className="chip">
                {s}
              </span>
            ))}
          </div>
          <div className="mt-5 flex flex-wrap items-center gap-5 text-sm font-medium">
            {p.live && (
              <a href={p.live} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-accent hover:underline">
                {p.liveLabel ?? 'Live'} <ArrowUpRight width={14} height={14} />
              </a>
            )}
            {p.href && (
              <a href={p.href} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-fg-2 hover:text-fg">
                <GitHub width={14} height={14} /> Source
              </a>
            )}
            <button
              type="button"
              className="text-fg-2 underline-offset-4 hover:text-fg hover:underline"
              onClick={() => {
                reset(true)
                onOpen(i)
              }}
            >
              Case study →
            </button>
            {!p.live && !p.href && <span className="text-fg-3">Code is private</span>}
          </div>
        </div>
        <span className="font-mono text-sm text-fg-3">{p.year}</span>
      </div>
    </article>
  )
}

/** A link when the project has a URL, otherwise a button that opens the case study. */
function Wrap({ url, label, onClick, children }: { url?: string; label: string; onClick: () => void; children: React.ReactNode }) {
  return url ? (
    <a href={url} target="_blank" rel="noreferrer" data-cursor="Open" className="block w-full" aria-label={label} onClick={onClick}>
      {children}
    </a>
  ) : (
    <button type="button" data-cursor="Case study" className="block w-full text-left" aria-label={label} onClick={onClick}>
      {children}
    </button>
  )
}

/** Full-screen case study. The card's artwork grows into its header with GSAP Flip. */
function Overlay({
  index,
  flipState,
  onClose,
  onNext,
}: {
  index: number
  flipState: Flip.FlipState | null
  onClose: () => void
  onNext: () => void
}) {
  const root = useRef<HTMLDivElement>(null)
  const p = projects[index]
  const next = projects[(index + 1) % projects.length]

  useLayoutEffect(() => {
    const el = root.current!
    const media = el.querySelector('[data-flip-id]')
    const content = el.querySelectorAll('[data-reveal]')
    el.scrollTop = 0
    const ctx = gsap.context(() => {
      gsap.fromTo(el, { backgroundColor: 'rgba(0,0,0,0)' }, { backgroundColor: 'var(--bg)', duration: 0.6, ease: 'power2.out' })
      if (flipState && !reducedMotion()) {
        Flip.from(flipState, { targets: media, duration: 1.1, ease: 'expo.inOut', absolute: true, zIndex: 5 })
      } else {
        gsap.from(media, { opacity: 0, y: 40, duration: 0.8 })
      }
      gsap.from(content, { y: 50, opacity: 0, stagger: 0.06, duration: 1.1, delay: flipState ? 0.55 : 0.1 })
    }, el)
    return () => ctx.revert()
  }, [index, flipState])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') onNext()
    }
    window.addEventListener('keydown', onKey)
    root.current?.querySelector<HTMLButtonElement>('[data-close]')?.focus()
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose, onNext])

  return (
    <div
      ref={root}
      className="fixed inset-0 z-[86] overflow-y-auto overscroll-contain"
      role="dialog"
      aria-modal="true"
      aria-labelledby="case-title"
      data-lenis-prevent
    >
      <div className="container-x pb-24 pt-20 lg:pt-24">
        <div className="relative">
          <div data-flip-id={`project-${index}`} className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-line sm:aspect-[16/9] lg:aspect-[21/9]">
            <Art p={p} i={index} big />
          </div>
        </div>

        <div className="mt-12 grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p data-reveal className="label mb-4">
              {p.kind} · {p.year}
            </p>
            <h2 data-reveal id="case-title" className="display text-[clamp(2.8rem,7vw,6.5rem)]">
              {p.title}
            </h2>
            {(p.live || p.href) && (
              <div data-reveal className="mt-8 flex flex-wrap gap-3">
                {p.live && (
                  <a
                    href={p.live}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-3 rounded-full bg-accent px-6 py-3.5 text-sm font-medium text-accent-ink"
                  >
                    <span className="relative flex h-2 w-2" aria-hidden="true">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent-ink opacity-60" />
                      <span className="relative inline-flex h-2 w-2 rounded-full bg-accent-ink" />
                    </span>
                    {p.liveLabel ?? 'Try it live'} <ArrowUpRight width={16} height={16} />
                  </a>
                )}
                {p.href && (
                  <a
                    href={p.href}
                    target="_blank"
                    rel="noreferrer"
                    className={
                      p.live
                        ? 'inline-flex items-center gap-3 rounded-full border border-line-2 px-6 py-3.5 text-sm font-medium'
                        : 'inline-flex items-center gap-3 rounded-full bg-accent px-6 py-3.5 text-sm font-medium text-accent-ink'
                    }
                  >
                    <GitHub width={16} height={16} /> View on GitHub
                  </a>
                )}
              </div>
            )}
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <p data-reveal className="text-[clamp(1.2rem,2vw,1.6rem)] leading-snug">
              {p.text}
            </p>
            <p data-reveal className="label mb-4 mt-12">
              What I did
            </p>
            <ul className="space-y-4">
              {p.details.map((d) => (
                <li data-reveal key={d} className="flex gap-4 text-fg-2">
                  <span className="mt-[0.7em] h-px w-5 shrink-0 bg-accent" aria-hidden />
                  {d}
                </li>
              ))}
            </ul>
            <p data-reveal className="label mb-4 mt-12">
              How it’s built
            </p>
            <ol className="space-y-4">
              {p.how.map((d, n) => (
                <li data-reveal key={d} className="flex gap-4 text-fg-2">
                  <span className="mt-[0.15em] w-6 shrink-0 font-mono text-xs text-accent" aria-hidden>
                    {String(n + 1).padStart(2, '0')}
                  </span>
                  {d}
                </li>
              ))}
            </ol>
            <p data-reveal className="label mb-4 mt-12">
              Stack
            </p>
            <div data-reveal className="flex flex-wrap gap-2">
              {p.stack.map((s) => (
                <span key={s} className="chip !text-fg">
                  {s}
                </span>
              ))}
            </div>
          </div>
        </div>

        <button
          data-reveal
          type="button"
          onClick={onNext}
          className="group mt-24 flex w-full items-end justify-between gap-6 border-t border-line pt-8 text-left"
        >
          <span>
            <span className="label">Next project</span>
            <span className="mt-2 block text-[clamp(2rem,5vw,4.5rem)] font-medium leading-none tracking-tight transition-colors group-hover:text-accent">
              {next.title}
            </span>
          </span>
          <ArrowUpRight width={48} height={48} className="shrink-0 transition-transform duration-500 ease-expo group-hover:rotate-45" />
        </button>
      </div>

      <div className="fixed right-[clamp(1.25rem,4vw,3.5rem)] top-5 z-10">
        <Magnetic>
          <button
            data-close
            type="button"
            onClick={onClose}
            className="grid h-12 w-12 place-items-center rounded-full bg-fg text-bg transition-transform duration-500 hover:rotate-90"
            aria-label="Close case study"
          >
            <Close />
          </button>
        </Magnetic>
      </div>
    </div>
  )
}

export default function Projects() {
  const root = useRef<HTMLElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState<number | null>(null)
  const [flipState, setFlipState] = useState<Flip.FlipState | null>(null)
  const closing = useRef(false)

  const openCase = useCallback((i: number) => {
    setFlipState(Flip.getState(`[data-card] [data-flip-id="project-${i}"]`))
    setOpen(i)
    lockScroll(true)
  }, [])

  const close = useCallback(() => {
    if (open === null || closing.current) return
    closing.current = true
    const dialog = document.querySelector<HTMLElement>('[role="dialog"][aria-labelledby="case-title"]')
    const i = open
    const finish = () => {
      // Grow back: capture the header, swap to the card, then Flip the card into place
      const state = Flip.getState(`[role="dialog"] [data-flip-id="project-${i}"]`)
      setOpen(null)
      setFlipState(null)
      lockScroll(false)
      requestAnimationFrame(() => {
        const target = document.querySelector(`[data-card] [data-flip-id="project-${i}"]`)
        if (target && !reducedMotion()) Flip.from(state, { targets: target, duration: 0.9, ease: 'expo.inOut', absolute: true, zIndex: 90 })
        closing.current = false
        document.querySelector<HTMLElement>(`[data-card]:nth-of-type(${i + 1}) button`)?.focus({ preventScroll: true })
      })
    }
    if (!dialog) return finish()
    dialog.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
    gsap.to(dialog.querySelectorAll('[data-reveal]'), { opacity: 0, y: 20, duration: 0.25, stagger: 0.01 })
    gsap.to(dialog, { backgroundColor: 'rgba(0,0,0,0)', duration: 0.35, delay: 0.1, onComplete: finish })
  }, [open])

  const next = useCallback(() => {
    setFlipState(null)
    setOpen((o) => (o === null ? o : (o + 1) % projects.length))
  }, [])

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      // Wide screens: pin the section and slide the row sideways as you scroll down
      mm.add('(min-width: 1024px) and (min-height: 560px) and (prefers-reduced-motion: no-preference)', () => {
        const el = track.current!
        const distance = () => Math.max(0, el.scrollWidth - window.innerWidth + 80)
        const tween = gsap.to(el, {
          x: () => -distance(),
          ease: 'none',
          scrollTrigger: {
            trigger: '[data-pin]',
            start: 'top top',
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 1,
            invalidateOnRefresh: true,
          },
        })
        gsap.utils.toArray<HTMLElement>('[data-card] [data-art]').forEach((art) => {
          gsap.fromTo(
            art,
            { xPercent: -8 },
            {
              xPercent: 8,
              ease: 'none',
              scrollTrigger: { trigger: art, containerAnimation: tween, start: 'left right', end: 'right left', scrub: true },
            },
          )
        })
        gsap.to('[data-hbar]', {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: { trigger: '[data-pin]', start: 'top top', end: () => `+=${distance()}`, scrub: true },
        })
      })
      // Phones, short landscape screens and reduced motion: a swipeable row
      mm.add('(max-width: 1023px), (max-height: 559px), (prefers-reduced-motion: reduce)', () => {
        gsap.utils.toArray<HTMLElement>('[data-card]').forEach((c) =>
          gsap.from(c, { y: 60, opacity: 0, duration: 1.1, scrollTrigger: { trigger: c, start: 'top 90%' } }),
        )
      })
    },
    { scope: root },
  )

  return (
    <section ref={root} id="projects" className="py-20 lg:py-28">
      <div className="container-x">
        <SectionHead
          index="04"
          label="Selected projects"
          title={
            <>
              Things I’ve <span className="serif italic text-fg-2">built</span> along the way.
            </>
          }
          aside={<span className="hidden lg:inline">Scroll → · click to open</span>}
        />
      </div>
      <div data-pin className="lg:flex lg:min-h-[100svh] lg:flex-col lg:justify-center lg:overflow-hidden [@media(max-height:559px)]:!block">
        <div
          ref={track}
          className="flex snap-x snap-mandatory gap-5 overflow-x-auto bleed-x pb-4 [scrollbar-width:none] lg:w-max lg:snap-none lg:gap-10 lg:overflow-visible lg:pr-[10vw] [@media(max-height:559px)]:!w-auto [@media(max-height:559px)]:!overflow-x-auto [&::-webkit-scrollbar]:hidden"
        >
          {projects.map((p, i) => (
            <div key={p.title} className="w-[84vw] shrink-0 snap-center sm:w-[62vw] md:w-[46vw] lg:w-auto">
              <Card p={p} i={i} onOpen={openCase} hidden={open === i} />
            </div>
          ))}
          <div className="hidden w-[min(30vw,400px)] shrink-0 flex-col justify-center lg:flex">
            <p className="serif text-5xl italic leading-tight text-fg-2">More on</p>
            <a
              href="https://github.com/Pushpendra20-BYTE"
              target="_blank"
              rel="noreferrer"
              className="group mt-2 flex items-center gap-3 text-5xl font-medium tracking-tight"
            >
              GitHub
              <ArrowUpRight width={40} height={40} className="transition-transform duration-500 ease-expo group-hover:rotate-45" />
            </a>
          </div>
        </div>
        <p className="container-x mt-4 font-mono text-[11px] text-fg-3 lg:hidden">← Swipe · tap a card for details</p>
        <div className="container-x mt-12 hidden lg:block">
          <div className="h-px bg-line">
            <div data-hbar className="h-full origin-left scale-x-0 bg-accent" />
          </div>
        </div>
      </div>

      {open !== null && <Overlay index={open} flipState={flipState} onClose={close} onNext={next} />}
    </section>
  )
}
