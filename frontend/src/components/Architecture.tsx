import { erp } from '../data/content'
import { Database } from './Icons'

const NODE = ['print', 'audit-sync']

/** StokSetu's architecture: one app, eleven services. Reflows from a wide row to a phone grid. */
export default function Architecture() {
  return (
    <figure className="arch">
      <div className="arch-app">
        <strong>React 19 and TypeScript app</strong>
        <span>390+ pages and components, typed REST clients</span>
      </div>
      <div className="arch-bus" aria-hidden>
        <i />
      </div>
      <ul>
        {erp.services.map((s) => (
          <li key={s} data-node={NODE.includes(s)}>
            <Database />
            <strong>{s}</strong>
            <span>{NODE.includes(s) ? 'Node.js' : 'Spring Boot'}</span>
          </li>
        ))}
      </ul>
      <figcaption>Nine Java 21 / Spring Boot 4 services and two in Node.js. They talk to each other only through their APIs.</figcaption>
    </figure>
  )
}
