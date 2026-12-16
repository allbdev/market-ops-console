/**
 * Rows for the analyst view's markets table: one per market, with every figure the table shows
 * and sorts by, plus the revenue history its sparkline draws. Pure functions over the dataset,
 * no React and no I/O.
 *
 * Missing percentages (no forecast, no prior-year base) are `undefined` rather than `null`, so
 * the table's sorting can place them last in either direction (`sortUndefined: 'last'`).
 */
import type { Dataset } from '#/contract/dataset'
import type { MarketStatus } from '#/contract/market-status'
import type { Period } from '#/contract/period'
import { STATUS_SEVERITY, marketKpis, scopeTrend } from './kpis'

/** One month of a market's revenue, for the sparkline. */
export interface RevenuePoint {
  period: Period
  revenue: number
}

export interface MarketTableRow {
  marketId: string
  name: string
  regionName: string
  /** The dataset's judgement at its latest period, not at `period`. */
  status: MarketStatus
  statusSeverity: number
  /** Revenue in `period`, in the dataset's currency. */
  revenue: number
  growthPct: number | undefined
  attainmentPct: number | undefined
  /** External market share, a single figure for the latest period. */
  sharePct: number
  units: number
  /** Revenue for up to 12 months ending at `period`, oldest first. */
  trend: Array<RevenuePoint>
}

/**
 * A market's revenue for the `months` months ending at `period` (inclusive), oldest first.
 * Shorter when the dataset starts later than that.
 */
export function revenueWindow(
  dataset: Dataset,
  marketId: string,
  period: Period,
  months = 12,
): Array<RevenuePoint> {
  const history = scopeTrend(dataset, { level: 'market', marketId }).filter((point) => point.period <= period)
  return history.slice(-months).map((point) => ({ period: point.period, revenue: point.actual }))
}

/** Every market's row for `period`, in dataset order. */
export function marketTableRows(dataset: Dataset, period: Period): Array<MarketTableRow> {
  const regionNames = new Map(dataset.regions.map((region) => [region.id, region.name]))

  return marketKpis(dataset, period).map((entry) => ({
    marketId: entry.market.id,
    name: entry.market.name,
    regionName: regionNames.get(entry.market.regionId) ?? entry.market.regionId,
    status: entry.market.kpis.status,
    statusSeverity: STATUS_SEVERITY[entry.market.kpis.status],
    revenue: entry.actual,
    growthPct: entry.growthPct ?? undefined,
    attainmentPct: entry.attainmentPct ?? undefined,
    sharePct: entry.market.kpis.sharePct,
    units: entry.units,
    trend: revenueWindow(dataset, entry.market.id, period),
  }))
}
