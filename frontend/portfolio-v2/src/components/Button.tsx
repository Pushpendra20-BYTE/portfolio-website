import type { AnchorHTMLAttributes, ReactNode } from 'react'
import Magnetic from './Magnetic'

type Props = AnchorHTMLAttributes<HTMLAnchorElement> & {
  variant?: 'solid' | 'ghost'
  icon?: ReactNode
}

/** Pill link with a rolling label and a fill that wipes up on hover. */
export default function Button({ variant = 'solid', icon, children, className = '', ...rest }: Props) {
  const solid = variant === 'solid'
  return (
    <Magnetic strength={0.25}>
      <a
        {...rest}
        className={`group relative inline-flex items-center gap-3 overflow-hidden rounded-full px-6 py-3.5 text-sm font-medium transition-colors duration-500 ${
          solid ? 'bg-accent text-accent-ink' : 'border border-line-2 text-fg hover:text-bg'
        } ${className}`}
      >
        <span
          aria-hidden
          className={`absolute inset-0 translate-y-full rounded-[inherit] transition-transform duration-500 ease-expo group-hover:translate-y-0 ${
            solid ? 'bg-fg' : 'bg-fg'
          }`}
        />
        <span className="relative block h-[1.25em] overflow-hidden leading-[1.25em]">
          <span className="block transition-transform duration-500 ease-expo group-hover:-translate-y-full">{children}</span>
          <span className={`block transition-transform duration-500 ease-expo group-hover:-translate-y-full ${solid ? 'text-bg' : 'text-bg'}`} aria-hidden>
            {children}
          </span>
        </span>
        {icon && (
          <span className={`relative transition-transform duration-500 ease-expo group-hover:rotate-45 ${solid ? 'group-hover:text-bg' : ''}`}>{icon}</span>
        )}
      </a>
    </Magnetic>
  )
}
