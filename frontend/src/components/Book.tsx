import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { profile, projects, type Project } from '../data/content'
import { reducedMotion } from '../lib/actions'
import { Link } from '../lib/router'
import { ArrowRight } from './Icons'
import Shot from './Shot'

/**
 * The hero: a bahi-khata, the red ledger Indian shops keep. It is hinged across the middle, as the real ones are,
 * and its pages are real projects.
 */
const entries: { slug: string; tab: string; line: string; rows: [string, string][] }[] = [
  { slug: 'hrms', tab: 'HRMS', line: 'Attendance, leave and payroll in one place.', rows: [['Check in', 'Face or QR'], ['Salary', 'Worked out daily'], ['Languages', 'Hindi, English']] },
  { slug: 'stoksetu', tab: 'ERP', line: 'Stock, sales, accounts and GST in one app.', rows: [['Front end', '390+ pages, components'], ['Backend', '11 services'], ['My role', 'Intern, InvenLogic']] },
  { slug: 'vikaspath', tab: 'Website', line: 'A live website an NGO updates itself.', rows: [['Content', 'Stored in MySQL'], ['Works on', 'Phone and desktop'], ['Status', 'Live']] },
  { slug: 'ai-image-identifier', tab: 'AI', line: 'Describes a photo and answers questions.', rows: [['Runs', 'In the browser'], ['Photos', 'Never leave the device'], ['Status', 'Live']] },
]
const bySlug = (slug: string) => projects.find((p) => p.slug === slug) as Project

function TopPage({ i }: { i: number }) {
  const e = entries[i]
  return (
    <div className="page page-top">
      <h2>{bySlug(e.slug).title}</h2>
      <p>{e.line}</p>
      <dl>
        {e.rows.map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
      <Link to={`work/${e.slug}/`} className="more">
        See the project <ArrowRight />
      </Link>
    </div>
  )
}

const BottomPage = ({ i }: { i: number }) => (
  <div className="page page-bottom">
    <Shot p={bySlug(entries[i].slug)} eager={i === 0} />
  </div>
)

const Cover = () => (
  <div className="cover">
    <div className="cover-label">
      <span lang="hi">बही खाता</span>
      <span>{profile.name}</span>
    </div>
  </div>
)

export default function Book() {
  const [at, setAt] = useState(() => (reducedMotion() ? 0 : -1))
  const [flip, setFlip] = useState<{ from: number; to: number } | null>(null)
  const leaf = useRef<HTMLDivElement>(null)

  const turn = useCallback(
    (to: number) => {
      if (flip || to === at) return
      if (reducedMotion()) setAt(to)
      else setFlip({ from: at, to })
    },
    [at, flip],
  )

  // Open the cover shortly after arriving
  useEffect(() => {
    if (at !== -1 || flip) return
    const t = setTimeout(() => turn(0), 650)
    return () => clearTimeout(t)
  }, [at, flip, turn])

  useLayoutEffect(() => {
    if (!flip || !leaf.current) return
    const forward = flip.to > flip.from
    const turnUp = ['rotateX(0deg)', 'rotateX(180deg)']
    const anim = leaf.current.animate(
      { transform: forward ? turnUp : turnUp.reverse() },
      { duration: flip.from === -1 ? 1300 : 800, easing: 'cubic-bezier(.45,.05,.2,1)', fill: 'both' },
    )
    anim.onfinish = () => {
      setAt(flip.to)
      setFlip(null)
    }
    return () => anim.cancel()
  }, [flip])

  // While a leaf turns, the earlier spread's top half and the later spread's bottom half lie flat beneath it
  const low = flip ? Math.min(flip.from, flip.to) : at
  const high = flip ? Math.max(flip.from, flip.to) : at
  const shown = flip ? flip.to : at

  return (
    <div className="book-stage">
      <div className="book" data-closed={at === -1 && !flip}>
        <div className="half half-top" data-empty={low < 0}>{low >= 0 && <TopPage i={low} />}</div>
        <div className="half half-bottom">{high >= 0 ? <BottomPage i={high} /> : <Cover />}</div>
        {flip && (
          <div ref={leaf} className="leaf" data-cover={low < 0} aria-hidden inert>
            <div className="face half half-bottom">{low >= 0 ? <BottomPage i={low} /> : <Cover />}</div>
            <div className="face face-back half half-top">
              <TopPage i={high} />
            </div>
          </div>
        )}
        <span className="thread" aria-hidden />
      </div>
      <div className="tabs" role="group" aria-label="Turn the ledger to a project">
        {entries.map((e, i) => (
          <button key={e.slug} aria-pressed={i === shown} onClick={() => turn(i)}>
            {e.tab}
          </button>
        ))}
      </div>
    </div>
  )
}
