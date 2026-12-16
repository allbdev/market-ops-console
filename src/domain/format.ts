/**
 * Number, money, percentage and period formatting, by locale. Pure functions over `Intl`.
 *
 * Every number the user reads goes through here, so the locale picker changes the whole page
 * at once and rounding is decided in one place.
 */
import type { Period } from '#/contract/period'

/** The locales the console offers. Formatting only: the interface text stays in English. */
export const SUPPORTED_LOCALES = ['en-US', 'de-DE', 'pt-BR', 'ja-JP'] as const
export type SupportedLocale = (typeof SUPPORTED_LOCALES)[number]
export const DEFAULT_LOCALE: SupportedLocale = 'en-US'

/** Shown wherever a value can't be computed (for example growth with no prior-year base). */
export const NOT_AVAILABLE = 'n/a'

interface MoneyOptions {
  locale: SupportedLocale
  currency: string
  /** `$22.9M` instead of `$22,850,419`. For tiles and chart axes, where space is tight. */
  compact?: boolean
}

/** Formats an amount of money: `$22,850,419`, or `$22.9M` when compact. */
export function formatMoney(value: number, { locale, currency, compact = false }: MoneyOptions): string {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    notation: compact ? 'compact' : 'standard',
    maximumFractionDigits: compact ? 1 : 0,
  }).format(value)
}

interface PercentOptions {
  locale: SupportedLocale
  /** Show a sign on positive values too (`+7.3%`). Use for changes, not for levels like attainment. */
  signed?: boolean
  fractionDigits?: number
}

/**
 * Formats a percentage given in percent units: `7.3` becomes `7.3%` (or `+7.3%` when signed).
 * `null` becomes "n/a".
 */
export function formatPercent(
  value: number | null,
  { locale, signed = false, fractionDigits = 1 }: PercentOptions,
): string {
  if (value === null) return NOT_AVAILABLE
  return new Intl.NumberFormat(locale, {
    style: 'percent',
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
    signDisplay: signed ? 'exceptZero' : 'auto',
  }).format(value / 100)
}

/** Formats a plain count, e.g. units sold: `5,443`, or `5.4K` when compact. */
export function formatCount(value: number, locale: SupportedLocale, compact = false): string {
  return new Intl.NumberFormat(locale, {
    notation: compact ? 'compact' : 'standard',
    maximumFractionDigits: compact ? 1 : 0,
  }).format(value)
}

/**
 * Formats a `YYYY-MM` period as a month: `Mar 2026` (short) or `March 2026` (long).
 * Built in UTC so the month never shifts with the viewer's time zone.
 */
export function formatPeriod(
  period: Period,
  locale: SupportedLocale,
  style: 'short' | 'long' = 'short',
): string {
  const [year, month] = period.split('-').map(Number)
  const date = new Date(Date.UTC(year ?? 1970, (month ?? 1) - 1, 1))
  return new Intl.DateTimeFormat(locale, { month: style, year: 'numeric', timeZone: 'UTC' }).format(date)
}
