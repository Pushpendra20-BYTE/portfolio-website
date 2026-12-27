import { useSyncExternalStore } from 'react'

/** Whether motion is off: the visitor's own choice on this site, else their system setting. */
const KEY = 'psr-still'
const listeners = new Set<() => void>()
let still = false
if (typeof window !== 'undefined') {
  let saved: string | null = null
  try {
    saved = localStorage.getItem(KEY)
  } catch {
    /* storage blocked: follow the system setting */
  }
  still = saved ? saved === '1' : window.matchMedia('(prefers-reduced-motion: reduce)').matches
  document.documentElement.classList.toggle('still', still)
}

export const isStill = () => still

export function setStill(next: boolean) {
  still = next
  document.documentElement.classList.toggle('still', next)
  try {
    localStorage.setItem(KEY, next ? '1' : '0')
  } catch {
    /* storage blocked: applies for this visit */
  }
  listeners.forEach((l) => l())
}

export function onStill(l: () => void) {
  listeners.add(l)
  return () => {
    listeners.delete(l)
  }
}

export const useStill = () => useSyncExternalStore(onStill, isStill, () => false)
