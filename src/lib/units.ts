import type { UnitSystem } from '@/types'

export const KG_PER_LB = 0.45359237
export const CM_PER_IN = 2.54

export const kgToLb = (kg: number) => kg / KG_PER_LB
export const lbToKg = (lb: number) => lb * KG_PER_LB
export const cmToIn = (cm: number) => cm / CM_PER_IN
export const inToCm = (inches: number) => inches * CM_PER_IN

const round1 = (n: number) => Math.round(n * 10) / 10

/** Converts a stored metric weight to the display unit. */
export const toDisplayWeight = (kg: number, units: UnitSystem) => round1(units === 'metric' ? kg : kgToLb(kg))
/** Converts a weight entered in the display unit to kilograms. */
export const fromDisplayWeight = (value: number, units: UnitSystem) => (units === 'metric' ? value : lbToKg(value))

export const toDisplayHeight = (cm: number, units: UnitSystem) => round1(units === 'metric' ? cm : cmToIn(cm))
export const fromDisplayHeight = (value: number, units: UnitSystem) => (units === 'metric' ? value : inToCm(value))

export const weightUnit = (units: UnitSystem) => (units === 'metric' ? 'kg' : 'lb')
export const heightUnit = (units: UnitSystem) => (units === 'metric' ? 'cm' : 'in')

/** Formats inches as feet + inches, e.g. 70 → 5′10″. */
export function formatFeetInches(inches: number): string {
  const total = Math.round(inches)
  return `${Math.floor(total / 12)}′${total % 12}″`
}
