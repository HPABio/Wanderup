/**
 * Festzuschuss (GKV fixed subsidy for dentures) – pure calculation helpers.
 * Rates live in the CMS (global "festzuschuss") so a law change never needs a deploy.
 */
import type { FestzuschussPeriod, FestzuschussSettings } from './types'

export type BonusLevel = 'none' | 'five' | 'ten'

export const bonusLevels: { value: BonusLevel; label: string; description: string }[] = [
  { value: 'none', label: 'Weniger als 5 Jahre', description: 'oder kein Bonusheft' },
  { value: 'five', label: '5 bis 9 Jahre', description: 'lückenlos eingetragen' },
  { value: 'ten', label: '10 Jahre und mehr', description: 'lückenlos eingetragen' },
]

export function bonusLevelFromYears(years: number): BonusLevel {
  if (years >= 10) return 'ten'
  if (years >= 5) return 'five'
  return 'none'
}

/** the period that applies to a treatment plan approved on `isoDate` */
export function periodFor(settings: FestzuschussSettings, isoDate: string): FestzuschussPeriod | undefined {
  return [...settings.periods]
    .sort((a, b) => a.validFrom.localeCompare(b.validFrom))
    .filter((p) => p.validFrom <= isoDate)
    .at(-1)
}

export function percentFor(period: FestzuschussPeriod, level: BonusLevel, hardship = false): number {
  if (hardship) return period.hardship
  if (level === 'ten') return period.bonus10
  if (level === 'five') return period.bonus5
  return period.base
}

/** illustrative subsidy and own share for a given Regelversorgung amount */
export function example(amount: number, percent: number) {
  const subsidy = Math.round((amount * percent) / 100)
  return { subsidy, ownShareOfRegelversorgung: Math.max(0, amount - subsidy) }
}

export const euro = (n: number) =>
  new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(n)

export const formatDate = (iso: string) =>
  new Intl.DateTimeFormat('de-DE', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(
    new Date(`${iso}T12:00:00Z`),
  )
