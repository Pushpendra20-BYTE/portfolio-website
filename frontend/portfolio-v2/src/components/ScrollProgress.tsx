import { useRef } from 'react'
import { gsap, useGSAP } from '../lib/motion'

export default function ScrollProgress() {
  const bar = useRef<HTMLDivElement>(null)
  useGSAP(() => {
    gsap.to(bar.current, {
      scaleX: 1,
      ease: 'none',
      scrollTrigger: { trigger: document.documentElement, start: 'top top', end: 'bottom bottom', scrub: 0.3 },
    })
  })
  return (
    <div className="fixed inset-x-0 top-0 z-[80] h-[2px]" aria-hidden>
      <div ref={bar} className="h-full origin-left scale-x-0 bg-accent" />
    </div>
  )
}
