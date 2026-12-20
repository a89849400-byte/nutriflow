export type Sex = 'male' | 'female'

export type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'very' | 'extra'

export type Goal = 'lose' | 'maintain' | 'gain'

export type UnitSystem = 'metric' | 'imperial'

export type DietApproach = 'balanced' | 'high-protein' | 'lower-carb' | 'vegetarian' | 'vegan' | 'mediterranean'

export type Locale = 'en' | 'fr' | 'ar'

/** All body measurements are stored in metric units (cm / kg). */
export interface UserProfile {
  age: number
  sex: Sex
  heightCm: number
  weightKg: number
  activity: ActivityLevel
  goal: Goal
  /** Percent adjustment applied to TDEE (deficit for "lose", surplus for "gain"). Ignored for "maintain". */
  adjustmentPercent: number
  /** Training sessions per week (optional). */
  trainingDays?: number
  dietApproach?: DietApproach
  foodPreferences?: string
  /** Estimated protein (g) the user already gets from regular food each day. */
  foodProteinEstimate?: number
  /** Optional protein override in g per kg of body weight. */
  proteinPerKg?: number
  /** Optional fat share of daily calories (percent). */
  fatPercent?: number
  /** Optional goal weight used by the progress tracker. */
  targetWeightKg?: number
}

export interface MacroTarget {
  grams: number
  kcal: number
  /** Share of total calories, 0-100. */
  percent: number
}

export interface NutritionResults {
  bmr: number
  tdee: number
  /** Daily calorie target after goal adjustment and safety checks. */
  calories: number
  /** Signed difference between target and TDEE (negative = deficit). */
  adjustmentKcal: number
  /** True when the minimum calorie safety floor raised the target. */
  minimumApplied: boolean
  /** True when protein had to be reduced to fit the calorie budget. */
  proteinCapped: boolean
  proteinPerKg: number
  fatPercent: number
  protein: MacroTarget
  carbs: MacroTarget
  fat: MacroTarget
  waterMl: number
  calculatedAt: string
}

export interface ProgressEntry {
  id: string
  /** ISO date (YYYY-MM-DD). */
  date: string
  weightKg: number
  note?: string
}

export interface Settings {
  units: UnitSystem
  locale: Locale
}
