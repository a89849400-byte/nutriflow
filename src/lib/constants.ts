import type { ActivityLevel, DietApproach, Goal, Sex } from '@/types'

export const KCAL_PER_GRAM = {
  protein: 4,
  carbs: 4,
  fat: 9,
} as const

export interface ActivityOption {
  id: ActivityLevel
  label: string
  description: string
  multiplier: number
}

export const ACTIVITY_LEVELS: readonly ActivityOption[] = [
  { id: 'sedentary', label: 'Sedentary', description: 'Little or no exercise', multiplier: 1.2 },
  { id: 'light', label: 'Lightly active', description: 'Exercise 1–3 days/week', multiplier: 1.375 },
  { id: 'moderate', label: 'Moderately active', description: 'Exercise 3–5 days/week', multiplier: 1.55 },
  { id: 'very', label: 'Very active', description: 'Hard exercise 6–7 days/week', multiplier: 1.725 },
  {
    id: 'extra',
    label: 'Extra active',
    description: 'Very intense training or physically demanding work',
    multiplier: 1.9,
  },
] as const

export const ACTIVITY_MULTIPLIERS: Record<ActivityLevel, number> = Object.fromEntries(
  ACTIVITY_LEVELS.map((a) => [a.id, a.multiplier]),
) as Record<ActivityLevel, number>

export interface GoalOption {
  id: Goal
  label: string
  description: string
  /** Allowed adjustment range in percent of TDEE. */
  range: { min: number; max: number; default: number; step: number }
}

export const GOALS: readonly GoalOption[] = [
  {
    id: 'lose',
    label: 'Lose Weight',
    description: 'A moderate calorie deficit to reduce body fat while preserving muscle.',
    range: { min: 10, max: 20, default: 15, step: 1 },
  },
  {
    id: 'maintain',
    label: 'Maintain Weight',
    description: 'Eat at maintenance to support performance and body recomposition.',
    range: { min: 0, max: 0, default: 0, step: 1 },
  },
  {
    id: 'gain',
    label: 'Build Muscle',
    description: 'A lean surplus that fuels training and muscle growth with minimal fat gain.',
    range: { min: 5, max: 10, default: 7, step: 1 },
  },
] as const

export const GOAL_MAP: Record<Goal, GoalOption> = Object.fromEntries(GOALS.map((g) => [g.id, g])) as Record<
  Goal,
  GoalOption
>

/**
 * Commonly cited minimum daily intakes for unsupervised calorie restriction.
 * Below these, professional supervision is generally advised.
 */
export const MIN_CALORIES: Record<Sex, number> = {
  female: 1200,
  male: 1500,
}

/** Default protein in g/kg of body weight by goal (general fitness range 1.4–2.0). */
export const PROTEIN_PER_KG: Record<Goal, number> = {
  lose: 1.8,
  maintain: 1.6,
  gain: 1.8,
}
/** Extra protein for regular resistance training (≥ 3 sessions/week). */
export const TRAINING_PROTEIN_BONUS = 0.2
export const PROTEIN_PER_KG_LIMITS = { min: 1.2, max: 2.4 } as const

export const FAT_PERCENT_DEFAULT = 25
export const FAT_PERCENT_LIMITS = { min: 20, max: 35 } as const

/** Water: base ml per kg of body weight plus an activity allowance. */
export const WATER_ML_PER_KG = 35
export const WATER_ACTIVITY_BONUS_ML: Record<ActivityLevel, number> = {
  sedentary: 0,
  light: 250,
  moderate: 500,
  very: 750,
  extra: 1000,
}

export const DIET_APPROACHES: readonly { id: DietApproach; label: string }[] = [
  { id: 'balanced', label: 'Balanced' },
  { id: 'high-protein', label: 'High protein' },
  { id: 'lower-carb', label: 'Lower carb' },
  { id: 'mediterranean', label: 'Mediterranean' },
  { id: 'vegetarian', label: 'Vegetarian' },
  { id: 'vegan', label: 'Vegan' },
] as const

export const INPUT_LIMITS = {
  age: { min: 15, max: 100 },
  heightCm: { min: 120, max: 230 },
  weightKg: { min: 35, max: 300 },
  trainingDays: { min: 0, max: 14 },
  foodProtein: { min: 0, max: 400 },
} as const

/** Typical protein per scoop of protein powder (g). */
export const PROTEIN_PER_SCOOP = 25

export const STORAGE_PREFIX = 'nutriflow:v1:'

export const APP_NAME = 'NutriFlow'
export const APP_TAGLINE = 'Your Body. Your Numbers. Your Nutrition.'
