/**
 * Aggregation over the fact table. Pure functions, no React and no I/O.
 *
 * Every number on the dashboard starts here: sum the `series` rows that belong to a scope,
 * per period. Regions and the portfolio are sums of markets, so they have no stored totals
 * that could drift from their parts.
 */
import type { Dataset, SeriesRow } from '#/contract/dataset'
import type { Period } from '#/contract/period'
import { marketRegionIndex, rowInScope } from './scope'
import type { Scope } from './scope'

/** Summed money and units for one scope in one period. Money is in `dataset.meta.currency`. */
export interface Totals {
  actual: number
  forecast: number
  priorYear: number
  units: number
}

export const EMPTY_TOTALS: Totals = { actual: 0, forecast: 0, priorYear: 0, units: 0 }

/** Adds up a list of fact-table rows. */
export function sumRows(rows: ReadonlyArray<SeriesRow>): Totals {
  return rows.reduce<Totals>(
    (sum, row) => ({
      actual: sum.actual + row.actual,
      forecast: sum.forecast + row.forecast,
      priorYear: sum.priorYear + row.priorYear,
      units: sum.units + row.units,
    }),
    EMPTY_TOTALS,
  )
}

/**
 * Totals for a scope in every period of the dataset, oldest first.
 *
 * Periods with no rows come back as zeros rather than being skipped, so charts and the heat
 * map always get one point per month and never silently close a gap.
 */
export function totalsByPeriod(dataset: Dataset, scope: Scope): Map<Period, Totals> {
  const marketRegion = marketRegionIndex(dataset)
  const byPeriod = new Map<Period, Totals>(dataset.meta.periods.map((period) => [period, EMPTY_TOTALS]))

  for (const row of dataset.series) {
    if (!rowInScope(row, scope, marketRegion)) continue
    const current = byPeriod.get(row.period) ?? EMPTY_TOTALS
    byPeriod.set(row.period, {
      actual: current.actual + row.actual,
      forecast: current.forecast + row.forecast,
      priorYear: current.priorYear + row.priorYear,
      units: current.units + row.units,
    })
  }

  return byPeriod
}

/** Totals for a scope in one period. Zeros if the period has no rows. */
export function totalsAt(dataset: Dataset, scope: Scope, period: Period): Totals {
  const marketRegion = marketRegionIndex(dataset)
  return sumRows(
    dataset.series.filter((row) => row.period === period && rowInScope(row, scope, marketRegion)),
  )
}
