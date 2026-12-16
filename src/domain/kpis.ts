/**
 * KPI calculations: growth, forecast attainment, month-on-month change, breakdowns, movers and
 * the markets that need attention. Pure functions over the dataset, no React and no I/O.
 *
 * Percentages are returned unrounded, in percent units (7.3 means 7.3%). Rounding is a display
 * concern and happens in `format.ts`. A percentage whose base is zero comes back as `null`
 * instead of `Infinity` or `NaN`, so the UI can show "n/a" instead of a nonsense number.
 */
import type { Anomaly, Dataset, Market } from '#/contract/dataset'
import type { MarketStatus } from '#/contract/market-status'
import type { Period } from '#/contract/period'
import { totalsAt, totalsByPeriod } from './aggregate'
import type { Totals } from './aggregate'
import { childScopes, scopeName } from './scope'
import type { Scope } from './scope'

/** Percentage change from `base` to `value`. `null` when there is no base to compare with. */
export function changePct(value: number, base: number): number | null {
  if (base === 0) return null
  return ((value - base) / base) * 100
}

/** Actual as a percentage of forecast: 100 means exactly on plan. `null` without a forecast. */
export function attainmentPct(actual: number, forecast: number): number | null {
  if (forecast === 0) return null
  return (actual / forecast) * 100
}

/** The period before `period` in the dataset, or `null` for the first one. */
export function previousPeriod(dataset: Dataset, period: Period): Period | null {
  const index = dataset.meta.periods.indexOf(period)
  return index > 0 ? (dataset.meta.periods[index - 1] ?? null) : null
}

/** The headline numbers for one scope in one period. */
export interface ScopeKpis extends Totals {
  scope: Scope
  name: string
  period: Period
  /** Revenue growth against the same month a year earlier. */
  growthPct: number | null
  /** Revenue as a percentage of forecast. */
  attainmentPct: number | null
  /** Revenue change against the previous month. `null` in the first month. */
  momPct: number | null
}

/** Computes revenue, year-on-year growth, attainment and month-on-month change for a scope. */
export function scopeKpis(dataset: Dataset, scope: Scope, period: Period): ScopeKpis {
  const totals = totalsAt(dataset, scope, period)
  const before = previousPeriod(dataset, period)
  const previousActual = before === null ? null : totalsAt(dataset, scope, before).actual

  return {
    ...totals,
    scope,
    name: scopeName(dataset, scope),
    period,
    growthPct: changePct(totals.actual, totals.priorYear),
    attainmentPct: attainmentPct(totals.actual, totals.forecast),
    momPct: previousActual === null ? null : changePct(totals.actual, previousActual),
  }
}

/** One month of a scope's history: what the time-series chart and the heat map draw. */
export interface TrendPoint extends Totals {
  period: Period
  growthPct: number | null
  attainmentPct: number | null
}

/** A scope's full history, one point per period, oldest first. */
export function scopeTrend(dataset: Dataset, scope: Scope): Array<TrendPoint> {
  return [...totalsByPeriod(dataset, scope)].map(([period, totals]) => ({
    ...totals,
    period,
    growthPct: changePct(totals.actual, totals.priorYear),
    attainmentPct: attainmentPct(totals.actual, totals.forecast),
  }))
}

/** KPIs for each child of a scope (the regions of the portfolio, the markets of a region, ...). */
export function breakdown(dataset: Dataset, scope: Scope, period: Period): Array<ScopeKpis> {
  return childScopes(dataset, scope).map((child) => scopeKpis(dataset, child, period))
}

/** Every market with its KPIs in a period, in dataset order. */
export function marketKpis(dataset: Dataset, period: Period): Array<ScopeKpis & { market: Market }> {
  return dataset.markets.map((market) => ({
    ...scopeKpis(dataset, { level: 'market', marketId: market.id }, period),
    market,
  }))
}

/**
 * The markets with the strongest and weakest year-on-year growth in a period.
 * Markets without a prior-year base are left out, since their growth is undefined.
 */
export function topMovers(
  dataset: Dataset,
  period: Period,
  count: number,
): { gainers: Array<ScopeKpis>; decliners: Array<ScopeKpis> } {
  const ranked = marketKpis(dataset, period)
    .filter((market) => market.growthPct !== null)
    .sort((a, b) => (b.growthPct ?? 0) - (a.growthPct ?? 0))

  return {
    gainers: ranked.slice(0, count),
    decliners: ranked.slice(-count).reverse(),
  }
}

/**
 * A market's most recent anomaly at or before `period`, or `null`. Anomalies after the month
 * in view are left out: looking at January, a March dip hasn't happened yet.
 */
export function latestAnomalyBy(market: Market, period: Period): Anomaly | null {
  const known = market.kpis.anomalies.filter((anomaly) => anomaly.period <= period)
  return known.reduce<Anomaly | null>(
    (latest, anomaly) => (latest === null || anomaly.period > latest.period ? anomaly : latest),
    null,
  )
}

/** Worst first: how status sorts in lists and tables. */
export const STATUS_SEVERITY: Record<MarketStatus, number> = { off_track: 0, at_risk: 1, on_track: 2 }

/** A market that is off track or at risk, with what the UI needs to say why. */
export interface MarketNeedingAttention {
  market: Market
  status: Exclude<MarketStatus, 'on_track'>
  kpis: ScopeKpis
  /**
   * The provider's latest anomaly up to the selected month, if any. It keeps its own period:
   * the note ("Revenue fell 27% versus the prior month") describes that month, not the one in
   * view, so the UI must show the date next to it.
   */
  anomaly: Anomaly | null
}

/**
 * Markets flagged off track or at risk, worst first: off track before at risk, then lowest
 * attainment first.
 *
 * Status comes from the dataset (it is a business judgement made at the latest period), so it
 * doesn't change with the selected period; the KPIs next to it are for `period`.
 */
export function marketsNeedingAttention(dataset: Dataset, period: Period): Array<MarketNeedingAttention> {
  const flagged: Array<MarketNeedingAttention> = []

  for (const market of dataset.markets) {
    const status = market.kpis.status
    if (status === 'on_track') continue
    flagged.push({
      market,
      status,
      kpis: scopeKpis(dataset, { level: 'market', marketId: market.id }, period),
      anomaly: latestAnomalyBy(market, period),
    })
  }

  return flagged.sort(
    (a, b) =>
      STATUS_SEVERITY[a.status] - STATUS_SEVERITY[b.status] ||
      (a.kpis.attainmentPct ?? 0) - (b.kpis.attainmentPct ?? 0),
  )
}
