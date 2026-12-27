import { useSyncExternalStore } from 'react'
import { trades } from '../data/preview'

/**
 * The visitor's business, shared by the preview, the planner and the 3D scene. It stays in this browser tab.
 * A link can carry it too: /freelance/?for=Sharma%20Traders&type=shop#yours opens the preview made out to that business.
 */
export type Lead = { name: string; trade: string }
const blank: Lead = { name: '', trade: trades[0].id }
export const NAME_LENGTH = 40

let lead = blank
if (typeof window !== 'undefined') {
  const q = new URLSearchParams(window.location.search)
  const type = q.get('type')
  lead = { name: (q.get('for') ?? '').slice(0, NAME_LENGTH), trade: trades.some((t) => t.id === type) ? type! : blank.trade }
}
const listeners = new Set<() => void>()

export const currentLead = () => lead
export function setLead(change: Partial<Lead>) {
  lead = { ...lead, ...change }
  listeners.forEach((l) => l())
}
export const useLead = () =>
  useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => {
        listeners.delete(l)
      }
    },
    currentLead,
    () => blank,
  )
