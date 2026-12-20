import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

const nf = new Intl.NumberFormat('en-US')
export const formatNumber = (n: number, digits = 0) =>
  digits === 0 ? nf.format(Math.round(n)) : new Intl.NumberFormat('en-US', { maximumFractionDigits: digits }).format(n)

export const formatLiters = (ml: number) => `${(ml / 1000).toFixed(1)}`

export function formatDate(iso: string, opts: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric', year: 'numeric' }) {
  // Parse YYYY-MM-DD as a local date (avoid UTC shift).
  const [y, m, d] = iso.slice(0, 10).split('-').map(Number)
  return new Intl.DateTimeFormat('en-US', opts).format(new Date(y, (m ?? 1) - 1, d ?? 1))
}

export const uid = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
