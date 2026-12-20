import { describe, expect, it } from 'vitest'
import {
  calculateBMR,
  calculateCalorieTarget,
  calculateMacros,
  calculateNutrition,
  calculateProteinGap,
  calculateTDEE,
  calculateWaterMl,
  defaultProteinPerKg,
  normalizeAdjustment,
} from './calculations'
import type { UserProfile } from '@/types'

const base: UserProfile = {
  age: 30,
  sex: 'male',
  heightCm: 180,
  weightKg: 80,
  activity: 'moderate',
  goal: 'maintain',
  adjustmentPercent: 0,
}

describe('calculateBMR (Mifflin-St Jeor)', () => {
  it('matches the male equation', () => {
    // 10*80 + 6.25*180 - 5*30 + 5 = 800 + 1125 - 150 + 5
    expect(calculateBMR({ weightKg: 80, heightCm: 180, age: 30, sex: 'male' })).toBe(1780)
  })

  it('matches the female equation', () => {
    // 10*60 + 6.25*165 - 5*28 - 161 = 600 + 1031.25 - 140 - 161
    expect(calculateBMR({ weightKg: 60, heightCm: 165, age: 28, sex: 'female' })).toBeCloseTo(1330.25)
  })

  it('differs by exactly 166 kcal between equations', () => {
    const p = { weightKg: 70, heightCm: 170, age: 40 }
    expect(calculateBMR({ ...p, sex: 'male' }) - calculateBMR({ ...p, sex: 'female' })).toBe(166)
  })
})

describe('calculateTDEE', () => {
  it.each([
    ['sedentary', 1.2],
    ['light', 1.375],
    ['moderate', 1.55],
    ['very', 1.725],
    ['extra', 1.9],
  ] as const)('applies the %s multiplier', (level, mult) => {
    expect(calculateTDEE(1000, level)).toBeCloseTo(1000 * mult)
  })
})

describe('calculateCalorieTarget', () => {
  it('returns TDEE for maintenance regardless of adjustment', () => {
    expect(calculateCalorieTarget(2500, 'maintain', 15, 'male')).toEqual({
      calories: 2500,
      adjustmentKcal: 0,
      minimumApplied: false,
    })
  })

  it('applies a percentage deficit for weight loss', () => {
    const r = calculateCalorieTarget(2500, 'lose', 20, 'male')
    expect(r.calories).toBe(2000)
    expect(r.adjustmentKcal).toBe(-500)
  })

  it('applies a percentage surplus for muscle gain', () => {
    const r = calculateCalorieTarget(2500, 'gain', 10, 'male')
    expect(r.calories).toBe(2750)
    expect(r.adjustmentKcal).toBe(250)
  })

  it('clamps out-of-range adjustments into the safe band', () => {
    expect(calculateCalorieTarget(2000, 'lose', 50, 'male').calories).toBe(1600) // clamped to 20%
    expect(calculateCalorieTarget(2000, 'gain', 30, 'male').calories).toBe(2200) // clamped to 10%
    expect(calculateCalorieTarget(2000, 'lose', 2, 'male').calories).toBe(1800) // clamped to 10%
  })

  it('enforces the minimum calorie floor for women', () => {
    const r = calculateCalorieTarget(1400, 'lose', 20, 'female')
    expect(r.calories).toBe(1200)
    expect(r.minimumApplied).toBe(true)
  })

  it('enforces the minimum calorie floor for men', () => {
    const r = calculateCalorieTarget(1700, 'lose', 20, 'male')
    expect(r.calories).toBe(1500)
    expect(r.minimumApplied).toBe(true)
  })

  it('never cuts when TDEE is already below the floor', () => {
    const r = calculateCalorieTarget(1150, 'lose', 15, 'female')
    expect(r.calories).toBe(1150)
    expect(r.adjustmentKcal).toBe(0)
    expect(r.minimumApplied).toBe(true)
  })
})

describe('normalizeAdjustment', () => {
  it('uses goal defaults when missing', () => {
    expect(normalizeAdjustment('lose', undefined)).toBe(15)
    expect(normalizeAdjustment('gain', undefined)).toBe(7)
    expect(normalizeAdjustment('maintain', 12)).toBe(0)
  })
})

describe('defaultProteinPerKg', () => {
  it('bumps protein for regular resistance training', () => {
    expect(defaultProteinPerKg('maintain')).toBe(1.6)
    expect(defaultProteinPerKg('maintain', 4)).toBe(1.8)
    expect(defaultProteinPerKg('gain', 5)).toBe(2)
    expect(defaultProteinPerKg('lose', 1)).toBe(1.8)
  })
})

describe('calculateMacros', () => {
  it('sets protein by body weight, fat by percent, carbs as remainder', () => {
    const m = calculateMacros({ calories: 2500, weightKg: 80, proteinPerKg: 2, fatPercent: 25 })
    expect(m.protein.grams).toBe(160)
    expect(m.fat.grams).toBe(69) // 625 kcal / 9
    expect(m.carbs.grams).toBe(Math.round((2500 - 640 - 621) / 4))
    expect(m.proteinCapped).toBe(false)
  })

  it('keeps macro calories within a few kcal of the target', () => {
    for (const calories of [1200, 1650, 2100, 2875, 3600]) {
      const m = calculateMacros({ calories, weightKg: 75, proteinPerKg: 1.8, fatPercent: 30 })
      const total = m.protein.kcal + m.carbs.kcal + m.fat.kcal
      expect(Math.abs(total - calories)).toBeLessThanOrEqual(4)
    }
  })

  it('percentages sum to ~100', () => {
    const m = calculateMacros({ calories: 2200, weightKg: 70, proteinPerKg: 1.6, fatPercent: 28 })
    expect(m.protein.percent + m.carbs.percent + m.fat.percent).toBeCloseTo(100, 0)
  })

  it('caps protein when it cannot fit the calorie budget', () => {
    const m = calculateMacros({ calories: 1200, weightKg: 250, proteinPerKg: 2.4, fatPercent: 35 })
    expect(m.proteinCapped).toBe(true)
    expect(m.carbs.grams).toBe(0)
    expect(m.protein.kcal + m.fat.kcal).toBeLessThanOrEqual(1200)
  })

  it('clamps fat percentage to 20–35%', () => {
    const low = calculateMacros({ calories: 2000, weightKg: 70, proteinPerKg: 1.6, fatPercent: 5 })
    const high = calculateMacros({ calories: 2000, weightKg: 70, proteinPerKg: 1.6, fatPercent: 60 })
    expect(low.fat.grams).toBe(Math.round(400 / 9))
    expect(high.fat.grams).toBe(Math.round(700 / 9))
  })
})

describe('calculateWaterMl', () => {
  it('scales with weight and activity and rounds to 50 ml', () => {
    expect(calculateWaterMl(80, 'sedentary')).toBe(2800)
    expect(calculateWaterMl(80, 'moderate')).toBe(3300)
    expect(calculateWaterMl(63, 'light') % 50).toBe(0)
  })
})

describe('calculateProteinGap', () => {
  it('computes the remaining protein (spec example 150 − 110 = 40 g)', () => {
    const g = calculateProteinGap(150, 110)
    expect(g.remaining).toBe(40)
    expect(g.scoops).toBe(1.5)
    expect(g.coveragePercent).toBe(73)
  })

  it('returns zero when food already covers the target', () => {
    const g = calculateProteinGap(120, 140)
    expect(g.remaining).toBe(0)
    expect(g.scoops).toBe(0)
    expect(g.coveragePercent).toBe(100)
  })

  it('suggests at least half a scoop for small gaps', () => {
    expect(calculateProteinGap(100, 95).scoops).toBe(0.5)
  })
})

describe('calculateNutrition', () => {
  it('produces a coherent end-to-end result', () => {
    const r = calculateNutrition({ ...base, goal: 'lose', adjustmentPercent: 15, trainingDays: 4 }, new Date('2026-01-01'))
    expect(r.bmr).toBe(1780)
    expect(r.tdee).toBe(Math.round(1780 * 1.55))
    expect(r.calories).toBe(Math.round(1780 * 1.55 * 0.85))
    expect(r.proteinPerKg).toBe(2)
    expect(r.protein.grams).toBe(160)
    expect(r.waterMl).toBe(3300)
    expect(r.calculatedAt).toBe('2026-01-01T00:00:00.000Z')
  })

  it('honours explicit protein and fat overrides', () => {
    const r = calculateNutrition({ ...base, proteinPerKg: 1.4, fatPercent: 30 })
    expect(r.protein.grams).toBe(112)
    expect(r.fatPercent).toBe(30)
  })
})
