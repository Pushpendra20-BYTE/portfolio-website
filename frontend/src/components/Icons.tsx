import type { SVGProps } from 'react'

type P = SVGProps<SVGSVGElement>
const base = { width: 18, height: 18, fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round' } as const

export const ArrowUpRight = (p: P) => (
  <svg viewBox="0 0 24 24" {...base} {...p}>
    <path d="M7 17 17 7M8 7h9v9" />
  </svg>
)
export const ArrowDown = (p: P) => (
  <svg viewBox="0 0 24 24" {...base} {...p}>
    <path d="M12 5v14M6 13l6 6 6-6" />
  </svg>
)
export const Sun = (p: P) => (
  <svg viewBox="0 0 24 24" {...base} {...p}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
  </svg>
)
export const Moon = (p: P) => (
  <svg viewBox="0 0 24 24" {...base} {...p}>
    <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" />
  </svg>
)
export const Search = (p: P) => (
  <svg viewBox="0 0 24 24" {...base} {...p}>
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5" />
  </svg>
)
export const Copy = (p: P) => (
  <svg viewBox="0 0 24 24" {...base} {...p}>
    <rect x="9" y="9" width="12" height="12" rx="2" />
    <path d="M5 15V5a2 2 0 0 1 2-2h10" />
  </svg>
)
export const Check = (p: P) => (
  <svg viewBox="0 0 24 24" {...base} {...p}>
    <path d="m5 12 5 5 9-10" />
  </svg>
)
export const Download = (p: P) => (
  <svg viewBox="0 0 24 24" {...base} {...p}>
    <path d="M12 4v12M6 11l6 6 6-6M4 20h16" />
  </svg>
)
export const Close = (p: P) => (
  <svg viewBox="0 0 24 24" {...base} {...p}>
    <path d="M6 6l12 12M18 6 6 18" />
  </svg>
)

const fillBase = { width: 18, height: 18, fill: 'currentColor' } as const

export const GitHub = (p: P) => (
  <svg viewBox="0 0 24 24" {...fillBase} {...p}>
    <path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.05-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.42-2.7 5.39-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z" />
  </svg>
)
export const LinkedIn = (p: P) => (
  <svg viewBox="0 0 24 24" {...fillBase} {...p}>
    <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.41v1.56h.05a3.74 3.74 0 0 1 3.37-1.85c3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z" />
  </svg>
)
export const LeetCode = (p: P) => (
  <svg viewBox="0 0 24 24" {...fillBase} {...p}>
    <path d="M13.48 0a1.37 1.37 0 0 0-.96.44L7.12 6.21l-2.87 3.07a5.27 5.27 0 0 0-1.21 2.06 5 5 0 0 0-.12 2.28 5 5 0 0 0 1.33 2.66l4.33 4.36a5.4 5.4 0 0 0 7.63-.02l2.6-2.58a1.38 1.38 0 1 0-1.94-1.95l-2.6 2.58a2.64 2.64 0 0 1-3.74.01l-4.33-4.36a2.4 2.4 0 0 1-.01-3.32l2.88-3.08 5.4-5.76A1.37 1.37 0 0 0 13.48 0Zm-2.87 13.33a1.38 1.38 0 1 0 0 2.75h9.73a1.38 1.38 0 1 0 0-2.75Z" />
  </svg>
)
export const GfG = (p: P) => (
  <svg viewBox="0 0 24 24" {...base} {...p}>
    <path d="m8 7-5 5 5 5M16 7l5 5-5 5M14 4l-4 16" />
  </svg>
)

export function SocialIcon({ label, ...p }: P & { label: string }) {
  switch (label) {
    case 'GitHub':
      return <GitHub {...p} />
    case 'LinkedIn':
      return <LinkedIn {...p} />
    case 'LeetCode':
      return <LeetCode {...p} />
    default:
      return <GfG {...p} />
  }
}

export const Menu = (p: P) => (
  <svg viewBox="0 0 24 24" {...base} {...p}>
    <path d="M4 8h16M4 16h16" />
  </svg>
)
export const ArrowRight = (p: P) => (
  <svg viewBox="0 0 24 24" {...base} {...p}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
)
export const Database = (p: P) => (
  <svg viewBox="0 0 24 24" {...base} {...p}>
    <ellipse cx="12" cy="6" rx="7" ry="3" />
    <path d="M5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3" />
  </svg>
)
export const SoundOn = (p: P) => (
  <svg viewBox="0 0 24 24" {...base} {...p}>
    <path d="M4 10v4h4l5 4V6l-5 4H4ZM16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11" />
  </svg>
)
export const SoundOff = (p: P) => (
  <svg viewBox="0 0 24 24" {...base} {...p}>
    <path d="M4 10v4h4l5 4V6l-5 4H4ZM17 10l4 4M21 10l-4 4" />
  </svg>
)
export const Pause = (p: P) => (
  <svg viewBox="0 0 24 24" {...base} {...p}>
    <path d="M9 6v12M15 6v12" />
  </svg>
)
export const Play = (p: P) => (
  <svg viewBox="0 0 24 24" {...base} {...p}>
    <path d="M8 5.5v13l10-6.5-10-6.5Z" />
  </svg>
)
export const ChatBubble = (p: P) => (
  <svg viewBox="0 0 24 24" {...base} {...p}>
    <path d="M12 4a8 8 0 0 0-6.9 12L4 20l4.1-1A8 8 0 1 0 12 4Z" />
  </svg>
)
