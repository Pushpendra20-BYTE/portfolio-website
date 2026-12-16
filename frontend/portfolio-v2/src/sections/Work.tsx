import { useRef } from 'react'
import SectionHead from '../components/SectionHead'
import { erp } from '../data/content'
import { gsap, useGSAP } from '../lib/motion'

const W = 1000
const H = 560
const top = { x: W / 2, y: 70 }

function Diagram() {
  const n = erp.services.length
  const nodes = erp.services.map((s, i) => {
    const x = 60 + (i * (W - 120)) / (n - 1)
    const y = 290 + Math.sin((i / (n - 1)) * Math.PI) * -40
    return { s, x, y }
  })

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Architecture: a React single-page app calls eleven microservices (nine Java Spring Boot), each with its own PostgreSQL database">
      <defs>
        <linearGradient id="wire" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--accent)" stopOpacity="0.9" />
          <stop offset="1" stopColor="var(--accent)" stopOpacity="0.15" />
        </linearGradient>
      </defs>

      {/* Wires */}
      {nodes.map(({ s, x, y }) => (
        <g key={`w-${s}`}>
          <path
            data-wire
            pathLength={1}
            d={`M ${top.x} ${top.y + 34} C ${top.x} ${(top.y + y) / 2 + 20}, ${x} ${(top.y + y) / 2 - 20}, ${x} ${y - 18}`}
            fill="none"
            stroke="url(#wire)"
            strokeWidth="1.2"
            strokeDasharray="1"
            strokeDashoffset="1"
          />
          <path data-wire pathLength={1} d={`M ${x} ${y + 18} L ${x} ${445}`} fill="none" stroke="var(--line-2)" strokeWidth="1" strokeDasharray="1" strokeDashoffset="1" />
          {/* Packet travelling down the wire */}
          <circle r="2.5" fill="var(--accent)" data-packet>
            <animateMotion
              dur={`${2.4 + (s.length % 5) * 0.35}s`}
              repeatCount="indefinite"
              path={`M ${top.x} ${top.y + 34} C ${top.x} ${(top.y + y) / 2 + 20}, ${x} ${(top.y + y) / 2 - 20}, ${x} ${y - 18}`}
            />
          </circle>
        </g>
      ))}

      {/* SPA */}
      <g data-node>
        <rect x={top.x - 190} y={top.y - 34} width="380" height="68" rx="16" fill="var(--bg-3)" stroke="var(--accent)" strokeOpacity="0.6" />
        <circle cx={top.x - 172} cy={top.y - 18} r="3" fill="var(--fg-3)" />
        <circle cx={top.x - 162} cy={top.y - 18} r="3" fill="var(--fg-3)" />
        <circle cx={top.x - 152} cy={top.y - 18} r="3" fill="var(--fg-3)" />
        <text x={top.x} y={top.y + 2} textAnchor="middle" fill="var(--fg)" fontSize="17" fontWeight="500">
          React 19 + TypeScript SPA
        </text>
        <text x={top.x} y={top.y + 22} textAnchor="middle" fill="var(--fg-3)" fontSize="11" fontFamily="JetBrains Mono">
          390+ pages · typed REST clients · lazy routes
        </text>
      </g>

      {/* Services + databases */}
      {nodes.map(({ s, x, y }) => (
        <g key={s} data-node>
          <rect x={x - 42} y={y - 18} width="84" height="36" rx="10" fill="var(--bg-2)" stroke="var(--line-2)" />
          <text x={x} y={y + 4} textAnchor="middle" fill="var(--fg)" fontSize={s.length > 11 ? 9 : 10.5} fontFamily="JetBrains Mono">
            {s}
          </text>
          <g transform={`translate(${x - 16} ${445})`}>
            <ellipse cx="16" cy="4" rx="16" ry="5" fill="var(--bg-3)" stroke="var(--line-2)" />
            <path d="M0 4 v22 a16 5 0 0 0 32 0 v-22" fill="var(--bg-3)" stroke="var(--line-2)" />
            <ellipse cx="16" cy="4" rx="16" ry="5" fill="none" stroke="var(--accent)" strokeOpacity="0.5" />
          </g>
        </g>
      ))}

      <text x={W / 2} y={H - 22} textAnchor="middle" fill="var(--fg-3)" fontSize="11" fontFamily="JetBrains Mono" letterSpacing="2">
        11 MICROSERVICES · 9 SPRING BOOT · ONE POSTGRESQL DB EACH · FLYWAY MIGRATIONS · DOCKER + JENKINS
      </text>
    </svg>
  )
}

export default function Work() {
  const root = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const tl = gsap.timeline({
        scrollTrigger: { trigger: '[data-diagram]', start: 'top 75%', end: 'bottom 60%', scrub: 1 },
      })
      tl.from('[data-node]', { opacity: 0, y: 20, stagger: 0.05, ease: 'power2.out', duration: 0.5 }, 0)
        .to('[data-wire]', { strokeDashoffset: 0, stagger: 0.02, ease: 'none', duration: 0.6 }, 0.1)
        .from('[data-packet]', { opacity: 0, duration: 0.2 }, 0.8)

      gsap.from('[data-mnode]', {
        y: 24,
        opacity: 0,
        stagger: 0.05,
        duration: 0.9,
        scrollTrigger: { trigger: '[data-diagram]', start: 'top 80%' },
      })
      gsap.from('[data-feature]', {
        y: 60,
        opacity: 0,
        stagger: 0.08,
        duration: 1.2,
        scrollTrigger: { trigger: '[data-features]', start: 'top 82%' },
      })
      gsap.from('[data-module]', {
        scale: 0.6,
        opacity: 0,
        stagger: 0.04,
        duration: 0.8,
        ease: 'back.out(2)',
        scrollTrigger: { trigger: '[data-modules]', start: 'top 88%' },
      })
    },
    { scope: root },
  )

  return (
    <section ref={root} id="work" className="container-x py-20 md:py-28">
      <SectionHead
        index="02"
        label="Featured work"
        title={
          <>
            StokSetu — an enterprise ERP, <span className="serif italic text-fg-2">rebuilt for speed.</span>
          </>
        }
        aside={<span className="hidden sm:inline">Oct 2026 — now</span>}
      />

      <div className="mb-14 grid gap-10 md:grid-cols-12">
        <p className="text-lg leading-relaxed text-fg-2 md:col-span-6">{erp.blurb}</p>
        <div data-modules className="flex flex-wrap content-start gap-2 md:col-span-5 md:col-start-8">
          {erp.modules.map((m) => (
            <span data-module key={m} className="chip !text-fg">
              {m}
            </span>
          ))}
        </div>
      </div>

      <div data-diagram className="spot overflow-hidden rounded-3xl border border-line bg-bg-2/60 p-4 md:p-10">
        <div className="label mb-6 flex justify-between">
          <span>System architecture</span>
          <span className="hidden md:inline">live traffic · illustrative</span>
        </div>
        <div className="hidden md:block">
          <Diagram />
        </div>
        {/* Phones: the same architecture, stacked */}
        <div className="md:hidden">
          <div data-mnode className="rounded-2xl border border-accent/50 bg-bg-3 p-4 text-center">
            <p className="font-medium">React 19 + TypeScript SPA</p>
            <p className="mt-1 font-mono text-[10px] text-fg-3">390+ pages · typed REST clients</p>
          </div>
          <div className="mx-auto h-8 w-px bg-gradient-to-b from-accent to-transparent" />
          <div className="grid grid-cols-2 gap-2">
            {erp.services.map((s) => (
              <div data-mnode key={s} className="flex items-center justify-between rounded-xl border border-line-2 bg-bg-2 px-3 py-2.5">
                <span className="font-mono text-[11px]">{s}</span>
                <span className="h-2 w-2 rounded-full bg-accent/70" aria-hidden />
              </div>
            ))}
          </div>
          <p className="mt-5 text-center font-mono text-[10px] leading-relaxed tracking-widest text-fg-3">
            11 MICROSERVICES · 9 ON SPRING BOOT
          </p>
        </div>
      </div>

      <div data-features className="mt-6 grid gap-px overflow-hidden rounded-3xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
        {erp.features.map((f, i) => (
          <article
            data-feature
            key={f.title}
            className="spot group bg-bg p-8 transition-colors duration-500 hover:bg-bg-2"
          >
            <div className="mb-10 flex items-center justify-between">
              <span className="font-mono text-xs text-fg-3">0{i + 1}</span>
              <span className="h-2 w-2 rounded-full bg-line-2 transition-colors duration-500 group-hover:bg-accent" />
            </div>
            <h3 className="mb-3 text-xl font-medium tracking-tight">{f.title}</h3>
            <p className="text-[14px] leading-relaxed text-fg-2">{f.text}</p>
          </article>
        ))}
      </div>

      <div className="mt-10 flex flex-wrap gap-2">
        {erp.stack.map((s) => (
          <span key={s} className="chip">
            {s}
          </span>
        ))}
      </div>
    </section>
  )
}
