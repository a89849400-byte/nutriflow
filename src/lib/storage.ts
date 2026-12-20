import type { z } from 'zod'
import { STORAGE_PREFIX } from './constants'
import { profileSchema, progressListSchema, resultsSchema, settingsSchema } from './validation'
import type { NutritionResults, ProgressEntry, Settings, UserProfile } from '@/types'

/**
 * Thin, validated LocalStorage layer. Everything stays on the device —
 * nothing is transmitted. Swapping this module for a remote adapter
 * (e.g. Supabase) only requires implementing the same `StorageAdapter` shape.
 */
export interface StorageAdapter {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
  removeItem(key: string): void
}

const memoryStore = new Map<string, string>()
const memoryAdapter: StorageAdapter = {
  getItem: (k) => memoryStore.get(k) ?? null,
  setItem: (k, v) => void memoryStore.set(k, v),
  removeItem: (k) => void memoryStore.delete(k),
}

function resolveAdapter(): StorageAdapter {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const probe = `${STORAGE_PREFIX}__probe`
      window.localStorage.setItem(probe, '1')
      window.localStorage.removeItem(probe)
      return window.localStorage
    }
  } catch {
    /* Private mode or disabled storage — fall back to memory. */
  }
  return memoryAdapter
}

let adapter: StorageAdapter | null = null
const getAdapter = () => (adapter ??= resolveAdapter())

/** Test hook / future backend hook. */
export function setStorageAdapter(next: StorageAdapter) {
  adapter = next
}

export const STORAGE_KEYS = {
  profile: `${STORAGE_PREFIX}profile`,
  results: `${STORAGE_PREFIX}results`,
  progress: `${STORAGE_PREFIX}progress`,
  settings: `${STORAGE_PREFIX}settings`,
} as const

function read<T>(key: string, schema: z.ZodType<T>): T | null {
  try {
    const raw = getAdapter().getItem(key)
    if (!raw) return null
    const parsed = schema.safeParse(JSON.parse(raw))
    return parsed.success ? parsed.data : null
  } catch {
    return null
  }
}

function write(key: string, value: unknown): boolean {
  try {
    if (value === null || value === undefined) getAdapter().removeItem(key)
    else getAdapter().setItem(key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}

export const storage = {
  loadProfile: (): UserProfile | null => read(STORAGE_KEYS.profile, profileSchema),
  saveProfile: (p: UserProfile | null) => write(STORAGE_KEYS.profile, p),

  loadResults: (): NutritionResults | null => read(STORAGE_KEYS.results, resultsSchema),
  saveResults: (r: NutritionResults | null) => write(STORAGE_KEYS.results, r),

  loadProgress: (): ProgressEntry[] => read(STORAGE_KEYS.progress, progressListSchema) ?? [],
  saveProgress: (entries: ProgressEntry[]) => write(STORAGE_KEYS.progress, entries),

  loadSettings: (): Settings | null => read(STORAGE_KEYS.settings, settingsSchema),
  saveSettings: (s: Settings) => write(STORAGE_KEYS.settings, s),

  clearAll: () => Object.values(STORAGE_KEYS).forEach((k) => getAdapter().removeItem(k)),
}

export interface ExportPayload {
  app: 'NutriFlow'
  version: 1
  exportedAt: string
  profile: UserProfile | null
  results: NutritionResults | null
  progress: ProgressEntry[]
  settings: Settings
}

export function buildExport(data: Omit<ExportPayload, 'app' | 'version' | 'exportedAt'>, now = new Date()): ExportPayload {
  return { app: 'NutriFlow', version: 1, exportedAt: now.toISOString(), ...data }
}

/** Triggers a client-side JSON download — no network involved. */
export function downloadJSON(payload: unknown, filename: string) {
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 0)
}
