import { createContext, use, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { calculateNutrition } from '@/lib/calculations'
import { storage } from '@/lib/storage'
import { uid } from '@/lib/utils'
import type { NutritionResults, ProgressEntry, Settings, UserProfile } from '@/types'

interface AppState {
  profile: UserProfile | null
  results: NutritionResults | null
  progress: ProgressEntry[]
  settings: Settings
}

interface AppActions {
  /** Saves a full profile and recalculates results. */
  saveProfile: (profile: UserProfile) => NutritionResults
  /** Merges changes into the profile and recalculates. Returns null when no profile exists. */
  updateProfile: (patch: Partial<UserProfile>) => NutritionResults | null
  addEntry: (entry: Omit<ProgressEntry, 'id'>) => ProgressEntry
  updateEntry: (id: string, patch: Omit<ProgressEntry, 'id'>) => void
  deleteEntry: (id: string) => ProgressEntry | undefined
  restoreEntry: (entry: ProgressEntry) => void
  updateSettings: (patch: Partial<Settings>) => void
  resetAll: () => void
}

type AppContextValue = AppState & AppActions

const DEFAULT_SETTINGS: Settings = { units: 'metric', locale: 'en' }

const AppContext = createContext<AppContextValue | null>(null)

const sortEntries = (list: ProgressEntry[]) => [...list].sort((a, b) => a.date.localeCompare(b.date))

export function AppProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<UserProfile | null>(() => storage.loadProfile())
  const [results, setResults] = useState<NutritionResults | null>(() => {
    const saved = storage.loadResults()
    const p = storage.loadProfile()
    // Recompute from the profile if results are missing (e.g. formula updates).
    return saved ?? (p ? calculateNutrition(p) : null)
  })
  const [progress, setProgress] = useState<ProgressEntry[]>(() => sortEntries(storage.loadProgress()))
  const [settings, setSettings] = useState<Settings>(() => storage.loadSettings() ?? DEFAULT_SETTINGS)

  useEffect(() => void storage.saveProfile(profile), [profile])
  useEffect(() => void storage.saveResults(results), [results])
  useEffect(() => void storage.saveProgress(progress), [progress])
  useEffect(() => void storage.saveSettings(settings), [settings])

  // Keep multiple tabs in sync.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (!e.key?.startsWith('nutriflow:')) return
      setProfile(storage.loadProfile())
      setResults(storage.loadResults())
      setProgress(sortEntries(storage.loadProgress()))
      setSettings(storage.loadSettings() ?? DEFAULT_SETTINGS)
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const saveProfile = useCallback((next: UserProfile) => {
    const r = calculateNutrition(next)
    setProfile(next)
    setResults(r)
    return r
  }, [])

  const updateProfile = useCallback(
    (patch: Partial<UserProfile>) => {
      if (!profile) return null
      const next = { ...profile, ...patch }
      const r = calculateNutrition(next)
      setProfile(next)
      setResults(r)
      return r
    },
    [profile],
  )

  const addEntry = useCallback((entry: Omit<ProgressEntry, 'id'>) => {
    const created = { ...entry, id: uid() }
    setProgress((list) => sortEntries([...list, created]))
    return created
  }, [])

  const updateEntry = useCallback((id: string, patch: Omit<ProgressEntry, 'id'>) => {
    setProgress((list) => sortEntries(list.map((e) => (e.id === id ? { ...patch, id } : e))))
  }, [])

  const deleteEntry = useCallback(
    (id: string) => {
      const removed = progress.find((e) => e.id === id)
      setProgress((list) => list.filter((e) => e.id !== id))
      return removed
    },
    [progress],
  )

  const restoreEntry = useCallback((entry: ProgressEntry) => {
    setProgress((list) => (list.some((e) => e.id === entry.id) ? list : sortEntries([...list, entry])))
  }, [])

  const updateSettings = useCallback((patch: Partial<Settings>) => setSettings((s) => ({ ...s, ...patch })), [])

  const resetAll = useCallback(() => {
    storage.clearAll()
    setProfile(null)
    setResults(null)
    setProgress([])
    setSettings(DEFAULT_SETTINGS)
  }, [])

  const value = useMemo<AppContextValue>(
    () => ({
      profile,
      results,
      progress,
      settings,
      saveProfile,
      updateProfile,
      addEntry,
      updateEntry,
      deleteEntry,
      restoreEntry,
      updateSettings,
      resetAll,
    }),
    [profile, results, progress, settings, saveProfile, updateProfile, addEntry, updateEntry, deleteEntry, restoreEntry, updateSettings, resetAll],
  )

  return <AppContext value={value}>{children}</AppContext>
}

export function useApp() {
  const ctx = use(AppContext)
  if (!ctx) throw new Error('useApp must be used inside <AppProvider>')
  return ctx
}
