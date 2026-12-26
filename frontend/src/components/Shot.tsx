import { erp, type Project } from '../data/content'

/** A project's picture: its screenshot, or a drawn plate where there is nothing public to photograph. */
export default function Shot({ p, eager = false }: { p: Project; eager?: boolean }) {
  if (p.image) return <img className="shot" src={p.image} alt={`Screenshot of ${p.title}`} loading={eager ? 'eager' : 'lazy'} />
  if (p.slug === 'stoksetu')
    return (
      <div className="shot plate" role="img" aria-label="StokSetu: one React app in front of eleven services">
        <span className="plate-app">One React app</span>
        <span className="plate-line" />
        <div className="plate-grid">
          {erp.services.map((s) => (
            <span key={s}>{s}</span>
          ))}
        </div>
      </div>
    )
  return (
    <div className="shot plate plate-lang" role="img" aria-label={`${p.title}, in Hindi and English`}>
      <span lang="hi">नमस्ते</span>
      <span>Hello</span>
    </div>
  )
}
