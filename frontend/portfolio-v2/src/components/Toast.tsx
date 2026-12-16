import { useEffect, useRef, useState } from 'react'
import { gsap } from '../lib/motion'
import { Check } from './Icons'

export default function Toast() {
  const [msg, setMsg] = useState('')
  const el = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let t: ReturnType<typeof setTimeout>
    const on = (e: Event) => {
      setMsg((e as CustomEvent<string>).detail)
      gsap.fromTo(el.current, { y: 40, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.6 })
      clearTimeout(t)
      t = setTimeout(() => gsap.to(el.current, { y: 40, autoAlpha: 0, duration: 0.4, ease: 'power2.in' }), 2200)
    }
    window.addEventListener('toast', on)
    return () => {
      window.removeEventListener('toast', on)
      clearTimeout(t)
    }
  }, [])

  return (
    <div
      ref={el}
      role="status"
      className="invisible fixed bottom-6 left-1/2 z-[90] flex -translate-x-1/2 items-center gap-2 rounded-full bg-fg px-5 py-3 text-sm font-medium text-bg opacity-0 shadow-xl"
    >
      <Check width={16} height={16} />
      {msg}
    </div>
  )
}
