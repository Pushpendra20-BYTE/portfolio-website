import { useEffect, useRef } from 'react'
import { reducedMotion } from '../lib/actions'

/** The film behind the site. Loaded after the page itself; without WebGL a still gradient stays in its place. */
export default function Universe() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    let stop: (() => void) | undefined
    let gone = false
    import('./engine')
      .then(({ startUniverse }) => {
        if (gone || !ref.current) return
        stop = startUniverse(ref.current, reducedMotion(), () => document.documentElement.classList.add('has-universe'))
      })
      .catch(() => {
        /* no WebGL: the page works on its own */
      })
    return () => {
      gone = true
      stop?.()
    }
  }, [])

  return <canvas ref={ref} className="universe" aria-hidden />
}
