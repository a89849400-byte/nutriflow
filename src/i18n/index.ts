import { useCallback, useEffect } from 'react'
import { useApp } from '@/context/AppContext'
import type { Locale } from '@/types'
import { en, type Dictionary } from './en'

type DeepPartial<T> = { [K in keyof T]?: T[K] extends string ? string : DeepPartial<T[K]> }

/** Future locales plug in here; missing keys fall back to English. */
const dictionaries: Record<Locale, DeepPartial<Dictionary>> = {
  en,
  fr: {},
  ar: {},
}

export const LOCALES: readonly { id: Locale; label: string; dir: 'ltr' | 'rtl'; available: boolean }[] = [
  { id: 'en', label: 'English', dir: 'ltr', available: true },
  { id: 'fr', label: 'Français (soon)', dir: 'ltr', available: false },
  { id: 'ar', label: 'العربية (soon)', dir: 'rtl', available: false },
]

type Path<T, P extends string = ''> = {
  [K in keyof T & string]: T[K] extends string ? `${P}${K}` : Path<T[K], `${P}${K}.`>
}[keyof T & string]

export type TranslationKey = Path<Dictionary>

function lookup(dict: unknown, key: string): string | undefined {
  const value = key.split('.').reduce<unknown>((acc, part) => (acc as Record<string, unknown> | undefined)?.[part], dict)
  return typeof value === 'string' ? value : undefined
}

export function translate(locale: Locale, key: TranslationKey): string {
  return lookup(dictionaries[locale], key) ?? lookup(en, key) ?? key
}

export function useI18n() {
  const { settings } = useApp()
  const locale = settings.locale
  const meta = LOCALES.find((l) => l.id === locale) ?? LOCALES[0]

  useEffect(() => {
    document.documentElement.lang = locale
    document.documentElement.dir = meta.dir
  }, [locale, meta.dir])

  const t = useCallback((key: TranslationKey) => translate(locale, key), [locale])
  return { t, locale, dir: meta.dir }
}
