import { beforeEach, describe, expect, it } from 'vitest'
import { createCalculatorSchema, createProgressEntrySchema, formValuesToMetric, todayISO } from './validation'
import { setStorageAdapter, storage } from './storage'
import { fromDisplayWeight, toDisplayWeight } from './units'

const valid = {
  age: 30,
  sex: 'female' as const,
  height: 168,
  weight: 62,
  activity: 'light' as const,
  goal: 'lose' as const,
  adjustmentPercent: 15,
}

describe('calculator schema', () => {
  const schema = createCalculatorSchema('metric')

  it('accepts a valid profile', () => {
    expect(schema.safeParse(valid).success).toBe(true)
  })

  it('reports required fields with friendly messages', () => {
    const r = schema.safeParse({ ...valid, age: undefined })
    expect(r.success).toBe(false)
    expect(r.error?.issues[0]?.message).toBe('Age is required')
  })

  it('rejects out-of-range values', () => {
    expect(schema.safeParse({ ...valid, age: 12 }).success).toBe(false)
    expect(schema.safeParse({ ...valid, height: 90 }).success).toBe(false)
    expect(schema.safeParse({ ...valid, weight: 500 }).success).toBe(false)
  })

  it('rejects an adjustment outside the goal range', () => {
    const r = schema.safeParse({ ...valid, adjustmentPercent: 30 })
    expect(r.success).toBe(false)
    expect(r.error?.issues[0]?.path).toEqual(['adjustmentPercent'])
  })

  it('uses imperial limits in imperial mode', () => {
    const imperial = createCalculatorSchema('imperial')
    expect(imperial.safeParse({ ...valid, height: 66, weight: 140 }).success).toBe(true)
    expect(imperial.safeParse({ ...valid, height: 168, weight: 62 }).success).toBe(false)
  })

  it('converts imperial input to metric', () => {
    const m = formValuesToMetric({ ...valid, height: 70, weight: 176 }, 'imperial')
    expect(m.heightCm).toBeCloseTo(177.8, 1)
    expect(m.weightKg).toBeCloseTo(79.8, 1)
  })
})

describe('progress entry schema', () => {
  it('rejects future dates', () => {
    const schema = createProgressEntrySchema('metric')
    expect(schema.safeParse({ date: '2999-01-01', weight: 70 }).success).toBe(false)
    expect(schema.safeParse({ date: todayISO(), weight: 70 }).success).toBe(true)
  })
})

describe('unit round-trips', () => {
  it('converts kg ⇄ lb', () => {
    expect(toDisplayWeight(100, 'imperial')).toBeCloseTo(220.5, 1)
    expect(fromDisplayWeight(220.462, 'imperial')).toBeCloseTo(100, 1)
  })
})

describe('storage', () => {
  beforeEach(() => {
    const map = new Map<string, string>()
    setStorageAdapter({
      getItem: (k) => map.get(k) ?? null,
      setItem: (k, v) => void map.set(k, v),
      removeItem: (k) => void map.delete(k),
    })
  })

  it('round-trips progress entries', () => {
    const entries = [{ id: 'a', date: '2026-01-02', weightKg: 80 }]
    storage.saveProgress(entries)
    expect(storage.loadProgress()).toEqual(entries)
  })

  it('ignores corrupted or invalid data', () => {
    storage.saveProfile({ age: 4 } as never)
    expect(storage.loadProfile()).toBeNull()
  })

  it('clears everything', () => {
    storage.saveSettings({ units: 'metric', locale: 'en' })
    storage.clearAll()
    expect(storage.loadSettings()).toBeNull()
  })
})
