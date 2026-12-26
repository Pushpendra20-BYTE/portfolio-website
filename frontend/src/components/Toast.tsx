import { useEffect, useState } from 'react'
import { Check } from './Icons'

export default function Toast() {
  const [msg, setMsg] = useState('')
  const [show, setShow] = useState(false)

  useEffect(() => {
    let t: ReturnType<typeof setTimeout>
    const on = (e: Event) => {
      setMsg((e as CustomEvent<string>).detail)
      setShow(true)
      clearTimeout(t)
      t = setTimeout(() => setShow(false), 2600)
    }
    window.addEventListener('toast', on)
    return () => {
      window.removeEventListener('toast', on)
      clearTimeout(t)
    }
  }, [])

  return (
    <div role="status" className="toast" data-show={show}>
      {show && (
        <>
          <Check width={16} height={16} /> {msg}
        </>
      )}
    </div>
  )
}
