import type { ReactNode } from 'react'

/** A project's screenshot in a small app window */
export default function Window({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="window">
      <div className="window-bar" aria-hidden>
        <i />
        <i />
        <i />
        <span>{title}</span>
      </div>
      {children}
    </div>
  )
}
