import { profile } from '../data/content'

export const openPalette = () => window.dispatchEvent(new Event('palette:open'))

export const toast = (message: string) => window.dispatchEvent(new CustomEvent('toast', { detail: message }))

export function copyEmail() {
  navigator.clipboard?.writeText(profile.email)
  toast('Email copied to clipboard')
}
