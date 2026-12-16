import { setStyle, STYLES, useSiteStyle, type SiteStyle } from '../lib/style'

/** Small swatch for each style, so the choice reads at a glance. */
const SWATCH: Record<SiteStyle, string> = {
  studio: 'bg-[conic-gradient(from_200deg,#d4ff5a,#0b0d02,#d4ff5a)]',
  cinema: 'bg-[linear-gradient(135deg,#3fc1c9,#0b0907_45%,#0b0907_55%,#f2b544)]',
  orbit: 'bg-[radial-gradient(circle_at_35%_30%,#ffffff,#8f7bff_35%,#5ce1ff_70%,#04050d)]',
}

/** Three site styles (Studio / Cinema / Orbit). `size="lg"` is the mobile-menu version with names. */
export default function StylePicker({ size = 'sm', className = '' }: { size?: 'sm' | 'lg'; className?: string }) {
  const current = useSiteStyle()
  return (
    <div role="radiogroup" aria-label="Site style" className={`style-picker flex items-center gap-1 rounded-full border border-line bg-bg/50 p-1 backdrop-blur-xl ${className}`}>
      {STYLES.map((s) => {
        const active = s.id === current
        return (
          <button
            key={s.id}
            role="radio"
            aria-checked={active}
            title={`${s.label} — ${s.hint}`}
            onClick={() => setStyle(s.id)}
            className={`flex items-center gap-2 rounded-full transition-colors ${size === 'lg' ? 'px-3 py-2 text-sm' : 'px-1.5 py-1.5 text-[12px] xl:px-2.5'} ${
              active ? 'bg-fg/[0.1] text-fg' : 'text-fg-2 hover:text-fg'
            }`}
          >
            <span className={`h-4 w-4 shrink-0 rounded-full ring-1 ring-line-2 ${SWATCH[s.id]}`} aria-hidden />
            <span className={size === 'lg' ? '' : 'hidden xl:inline'}>{s.label}</span>
          </button>
        )
      })}
    </div>
  )
}
