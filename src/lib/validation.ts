import { z } from 'zod'
import { GOAL_MAP, INPUT_LIMITS } from './constants'
import { fromDisplayHeight, fromDisplayWeight, heightUnit, toDisplayHeight, toDisplayWeight, weightUnit } from './units'
import type { UnitSystem } from '@/types'

/* -------------------------------------------------------------------------- */
/*                             Shared enum schemas                            */
/* -------------------------------------------------------------------------- */

export const sexSchema = z.enum(['male', 'female'], { error: 'Select the equation to use' })
export const activitySchema = z.enum(['sedentary', 'light', 'moderate', 'very', 'extra'], {
  error: 'Choose your activity level',
})
export const goalSchema = z.enum(['lose', 'maintain', 'gain'], { error: 'Choose your fitness objective' })
export const dietSchema = z.enum(['balanced', 'high-protein', 'lower-carb', 'vegetarian', 'vegan', 'mediterranean'])
export const unitSchema = z.enum(['metric', 'imperial'])
export const localeSchema = z.enum(['en', 'fr', 'ar'])

/** Converts empty inputs to `undefined` so optional numbers validate cleanly. */
export const toOptionalNumber = (value: unknown): number | undefined => {
  if (value === '' || value === null || value === undefined) return undefined
  const n = typeof value === 'number' ? value : Number(value)
  return Number.isFinite(n) ? n : undefined
}

const requiredNumber = (label: string) =>
  z.number({ error: (issue) => (issue.input === undefined ? `${label} is required` : `Enter a valid ${label.toLowerCase()}`) })

/* -------------------------------------------------------------------------- */
/*                          Calculator form (UI units)                        */
/* -------------------------------------------------------------------------- */

export function createCalculatorSchema(units: UnitSystem) {
  const hMin = toDisplayHeight(INPUT_LIMITS.heightCm.min, units)
  const hMax = toDisplayHeight(INPUT_LIMITS.heightCm.max, units)
  const wMin = toDisplayWeight(INPUT_LIMITS.weightKg.min, units)
  const wMax = toDisplayWeight(INPUT_LIMITS.weightKg.max, units)
  const hu = heightUnit(units)
  const wu = weightUnit(units)

  return z
    .object({
      age: requiredNumber('Age')
        .int('Age must be a whole number')
        .min(INPUT_LIMITS.age.min, `NutriFlow is designed for ages ${INPUT_LIMITS.age.min}+`)
        .max(INPUT_LIMITS.age.max, `Age must be ${INPUT_LIMITS.age.max} or below`),
      sex: sexSchema,
      height: requiredNumber('Height')
        .min(hMin, `Height must be at least ${Math.ceil(hMin)} ${hu}`)
        .max(hMax, `Height must be ${Math.floor(hMax)} ${hu} or less`),
      weight: requiredNumber('Weight')
        .min(wMin, `Weight must be at least ${Math.ceil(wMin)} ${wu}`)
        .max(wMax, `Weight must be ${Math.floor(wMax)} ${wu} or less`),
      activity: activitySchema,
      goal: goalSchema,
      adjustmentPercent: z.number(),
      trainingDays: z
        .number()
        .int('Use a whole number of sessions')
        .min(INPUT_LIMITS.trainingDays.min, 'Cannot be negative')
        .max(INPUT_LIMITS.trainingDays.max, `Maximum ${INPUT_LIMITS.trainingDays.max} sessions per week`)
        .optional(),
      dietApproach: dietSchema.optional(),
      foodPreferences: z.string().trim().max(240, 'Keep preferences under 240 characters').optional(),
      foodProteinEstimate: z
        .number()
        .min(INPUT_LIMITS.foodProtein.min, 'Cannot be negative')
        .max(INPUT_LIMITS.foodProtein.max, `Maximum ${INPUT_LIMITS.foodProtein.max} g`)
        .optional(),
    })
    .superRefine((data, ctx) => {
      const range = GOAL_MAP[data.goal]?.range
      if (!range || data.goal === 'maintain') return
      if (data.adjustmentPercent < range.min || data.adjustmentPercent > range.max) {
        ctx.addIssue({
          code: 'custom',
          path: ['adjustmentPercent'],
          message: `Adjustment must be between ${range.min}% and ${range.max}%`,
        })
      }
    })
}

export type CalculatorFormValues = z.infer<ReturnType<typeof createCalculatorSchema>>

/** Fields validated on each step of the calculator wizard. */
export const STEP_FIELDS: readonly (readonly (keyof CalculatorFormValues)[])[] = [
  ['age', 'sex', 'height', 'weight'],
  ['activity'],
  ['goal', 'adjustmentPercent'],
  ['trainingDays', 'dietApproach', 'foodPreferences', 'foodProteinEstimate'],
] as const

export function formValuesToMetric(values: CalculatorFormValues, units: UnitSystem) {
  return {
    heightCm: Math.round(fromDisplayHeight(values.height, units) * 10) / 10,
    weightKg: Math.round(fromDisplayWeight(values.weight, units) * 10) / 10,
  }
}

/* -------------------------------------------------------------------------- */
/*                        Persisted data (metric units)                       */
/* -------------------------------------------------------------------------- */

export const profileSchema = z.object({
  age: z.number().int().min(INPUT_LIMITS.age.min).max(INPUT_LIMITS.age.max),
  sex: sexSchema,
  heightCm: z.number().min(INPUT_LIMITS.heightCm.min).max(INPUT_LIMITS.heightCm.max),
  weightKg: z.number().min(INPUT_LIMITS.weightKg.min).max(INPUT_LIMITS.weightKg.max),
  activity: activitySchema,
  goal: goalSchema,
  adjustmentPercent: z.number().min(0).max(25),
  trainingDays: z.number().int().min(0).max(14).optional(),
  dietApproach: dietSchema.optional(),
  foodPreferences: z.string().max(240).optional(),
  foodProteinEstimate: z.number().min(0).max(400).optional(),
  proteinPerKg: z.number().min(1).max(3).optional(),
  fatPercent: z.number().min(15).max(40).optional(),
  targetWeightKg: z.number().min(INPUT_LIMITS.weightKg.min).max(INPUT_LIMITS.weightKg.max).optional(),
})

const macroSchema = z.object({ grams: z.number(), kcal: z.number(), percent: z.number() })

export const resultsSchema = z.object({
  bmr: z.number(),
  tdee: z.number(),
  calories: z.number(),
  adjustmentKcal: z.number(),
  minimumApplied: z.boolean(),
  proteinCapped: z.boolean(),
  proteinPerKg: z.number(),
  fatPercent: z.number(),
  protein: macroSchema,
  carbs: macroSchema,
  fat: macroSchema,
  waterMl: z.number(),
  calculatedAt: z.string(),
})

export const progressEntrySchema = z.object({
  id: z.string().min(1),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  weightKg: z.number().min(INPUT_LIMITS.weightKg.min).max(INPUT_LIMITS.weightKg.max),
  note: z.string().max(140).optional(),
})

export const progressListSchema = z.array(progressEntrySchema)

export const settingsSchema = z.object({
  units: unitSchema,
  locale: localeSchema,
})

/* -------------------------------------------------------------------------- */
/*                          Progress entry form (UI)                          */
/* -------------------------------------------------------------------------- */

export function createProgressEntrySchema(units: UnitSystem) {
  const wMin = toDisplayWeight(INPUT_LIMITS.weightKg.min, units)
  const wMax = toDisplayWeight(INPUT_LIMITS.weightKg.max, units)
  const wu = weightUnit(units)
  return z.object({
    date: z
      .string({ error: 'Date is required' })
      .regex(/^\d{4}-\d{2}-\d{2}$/, 'Choose a valid date')
      .refine((d) => d <= todayISO(), 'Date cannot be in the future'),
    weight: requiredNumber('Weight')
      .min(wMin, `Weight must be at least ${Math.ceil(wMin)} ${wu}`)
      .max(wMax, `Weight must be ${Math.floor(wMax)} ${wu} or less`),
    note: z.string().trim().max(140, 'Keep notes under 140 characters').optional(),
  })
}

export type ProgressEntryFormValues = z.infer<ReturnType<typeof createProgressEntrySchema>>

/** Local calendar date as YYYY-MM-DD. */
export function todayISO(date: Date = new Date()): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}
