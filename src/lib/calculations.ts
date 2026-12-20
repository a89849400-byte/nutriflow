import {
  ACTIVITY_MULTIPLIERS,
  FAT_PERCENT_DEFAULT,
  FAT_PERCENT_LIMITS,
  GOAL_MAP,
  KCAL_PER_GRAM,
  MIN_CALORIES,
  PROTEIN_PER_KG,
  PROTEIN_PER_KG_LIMITS,
  PROTEIN_PER_SCOOP,
  TRAINING_PROTEIN_BONUS,
  WATER_ACTIVITY_BONUS_ML,
  WATER_ML_PER_KG,
} from './constants'
import type { ActivityLevel, Goal, MacroTarget, NutritionResults, Sex, UserProfile } from '@/types'

/* -------------------------------------------------------------------------- */
/*                                   Helpers                                  */
/* -------------------------------------------------------------------------- */

export const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

const round = (value: number, step = 1) => Math.round(value / step) * step

/* -------------------------------------------------------------------------- */
/*                                Energy model                                */
/* -------------------------------------------------------------------------- */

/**
 * Basal Metabolic Rate using the Mifflin-St Jeor equation.
 *  - Male:   10 × kg + 6.25 × cm − 5 × age + 5
 *  - Female: 10 × kg + 6.25 × cm − 5 × age − 161
 */
export function calculateBMR(input: { weightKg: number; heightCm: number; age: number; sex: Sex }): number {
  const { weightKg, heightCm, age, sex } = input
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age
  return base + (sex === 'male' ? 5 : -161)
}

/** Total Daily Energy Expenditure = BMR × activity multiplier. */
export function calculateTDEE(bmr: number, activity: ActivityLevel): number {
  return bmr * ACTIVITY_MULTIPLIERS[activity]
}

/** Clamp a requested adjustment into the safe range configured for the goal. */
export function normalizeAdjustment(goal: Goal, percent: number | undefined): number {
  const { range } = GOAL_MAP[goal]
  if (goal === 'maintain') return 0
  if (percent === undefined || Number.isNaN(percent)) return range.default
  return clamp(percent, range.min, range.max)
}

export interface CalorieTarget {
  calories: number
  adjustmentKcal: number
  minimumApplied: boolean
}

/**
 * Applies the goal adjustment (deficit / surplus) to TDEE and enforces the
 * minimum-calorie safety floor for weight loss.
 */
export function calculateCalorieTarget(
  tdee: number,
  goal: Goal,
  adjustmentPercent: number | undefined,
  sex: Sex,
): CalorieTarget {
  const pct = normalizeAdjustment(goal, adjustmentPercent)
  let target = tdee
  if (goal === 'lose') target = tdee * (1 - pct / 100)
  if (goal === 'gain') target = tdee * (1 + pct / 100)

  let minimumApplied = false
  if (goal === 'lose') {
    // Never cut below the sex-specific floor; if TDEE itself is below the floor, don't cut at all.
    const floor = Math.min(MIN_CALORIES[sex], tdee)
    if (target < floor) {
      target = floor
      minimumApplied = true
    }
  }

  const calories = round(target)
  return { calories, adjustmentKcal: calories - round(tdee), minimumApplied }
}

/* -------------------------------------------------------------------------- */
/*                               Macronutrients                               */
/* -------------------------------------------------------------------------- */

/** Default protein (g/kg) for a goal, with a bump for regular resistance training. */
export function defaultProteinPerKg(goal: Goal, trainingDays?: number): number {
  const base = PROTEIN_PER_KG[goal]
  const bonus = trainingDays !== undefined && trainingDays >= 3 ? TRAINING_PROTEIN_BONUS : 0
  return round(clamp(base + bonus, PROTEIN_PER_KG_LIMITS.min, PROTEIN_PER_KG_LIMITS.max), 0.1)
}

export interface MacroInput {
  calories: number
  weightKg: number
  proteinPerKg: number
  fatPercent: number
}

export interface MacroResult {
  protein: MacroTarget
  carbs: MacroTarget
  fat: MacroTarget
  proteinCapped: boolean
}

/**
 * Protein is set from body weight, fat from a share of total calories,
 * and carbohydrates fill the remaining energy.
 */
export function calculateMacros({ calories, weightKg, proteinPerKg, fatPercent }: MacroInput): MacroResult {
  const pPerKg = clamp(proteinPerKg, PROTEIN_PER_KG_LIMITS.min, PROTEIN_PER_KG_LIMITS.max)
  const fPct = clamp(fatPercent, FAT_PERCENT_LIMITS.min, FAT_PERCENT_LIMITS.max)

  const fatGrams = Math.round((calories * (fPct / 100)) / KCAL_PER_GRAM.fat)
  const fatKcal = fatGrams * KCAL_PER_GRAM.fat

  let proteinGrams = Math.round(pPerKg * weightKg)
  let proteinCapped = false
  const proteinBudget = calories - fatKcal
  if (proteinGrams * KCAL_PER_GRAM.protein > proteinBudget) {
    proteinGrams = Math.max(0, Math.floor(proteinBudget / KCAL_PER_GRAM.protein))
    proteinCapped = true
  }
  const proteinKcal = proteinGrams * KCAL_PER_GRAM.protein

  const carbGrams = Math.max(0, Math.round((calories - proteinKcal - fatKcal) / KCAL_PER_GRAM.carbs))
  const carbKcal = carbGrams * KCAL_PER_GRAM.carbs

  const total = proteinKcal + fatKcal + carbKcal || 1
  const pct = (kcal: number) => Math.round((kcal / total) * 1000) / 10

  return {
    protein: { grams: proteinGrams, kcal: proteinKcal, percent: pct(proteinKcal) },
    carbs: { grams: carbGrams, kcal: carbKcal, percent: pct(carbKcal) },
    fat: { grams: fatGrams, kcal: fatKcal, percent: pct(fatKcal) },
    proteinCapped,
  }
}

/* -------------------------------------------------------------------------- */
/*                                 Hydration                                  */
/* -------------------------------------------------------------------------- */

/** General daily fluid estimate: 35 ml/kg plus an activity allowance, rounded to 50 ml. */
export function calculateWaterMl(weightKg: number, activity: ActivityLevel): number {
  return round(weightKg * WATER_ML_PER_KG + WATER_ACTIVITY_BONUS_ML[activity], 50)
}

/* -------------------------------------------------------------------------- */
/*                                Supplements                                 */
/* -------------------------------------------------------------------------- */

export interface ProteinGap {
  target: number
  fromFood: number
  remaining: number
  /** Approximate scoops of protein powder to close the gap (0 when covered). */
  scoops: number
  /** Share of the target already covered by food, 0-100. */
  coveragePercent: number
}

export function calculateProteinGap(targetGrams: number, foodGrams: number): ProteinGap {
  const fromFood = Math.max(0, foodGrams)
  const remaining = Math.max(0, Math.round(targetGrams - fromFood))
  return {
    target: targetGrams,
    fromFood,
    remaining,
    scoops: remaining === 0 ? 0 : Math.round((remaining / PROTEIN_PER_SCOOP) * 2) / 2 || 0.5,
    coveragePercent: targetGrams > 0 ? Math.min(100, Math.round((fromFood / targetGrams) * 100)) : 0,
  }
}

/* -------------------------------------------------------------------------- */
/*                                Orchestrator                                */
/* -------------------------------------------------------------------------- */

export function calculateNutrition(profile: UserProfile, now: Date = new Date()): NutritionResults {
  const bmr = calculateBMR(profile)
  const tdee = calculateTDEE(bmr, profile.activity)
  const target = calculateCalorieTarget(tdee, profile.goal, profile.adjustmentPercent, profile.sex)

  const proteinPerKg = profile.proteinPerKg ?? defaultProteinPerKg(profile.goal, profile.trainingDays)
  const fatPercent = profile.fatPercent ?? FAT_PERCENT_DEFAULT
  const macros = calculateMacros({
    calories: target.calories,
    weightKg: profile.weightKg,
    proteinPerKg,
    fatPercent,
  })

  return {
    bmr: Math.round(bmr),
    tdee: Math.round(tdee),
    calories: target.calories,
    adjustmentKcal: target.adjustmentKcal,
    minimumApplied: target.minimumApplied,
    proteinCapped: macros.proteinCapped,
    proteinPerKg: clamp(proteinPerKg, PROTEIN_PER_KG_LIMITS.min, PROTEIN_PER_KG_LIMITS.max),
    fatPercent: clamp(fatPercent, FAT_PERCENT_LIMITS.min, FAT_PERCENT_LIMITS.max),
    protein: macros.protein,
    carbs: macros.carbs,
    fat: macros.fat,
    waterMl: calculateWaterMl(profile.weightKg, profile.activity),
    calculatedAt: now.toISOString(),
  }
}
