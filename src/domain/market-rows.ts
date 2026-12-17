/**
 * Rows for the analyst view's markets table: one per market, with every figure the table shows
 * and sorts by, plus the revenue history its sparkline draws. Drilled into a region, market or
 * product, the table narrows to that region's markets. Pure functions over the dataset, no React
 * and no I/O.
 *
 * Missing percentages (no forecast, no prior-year base) are `undefined` rather than `null`, so
 * the table's sorting can place them last in either direction (`sortUndefined: 'last'`).
 */
import type { Dataset } from '#/contract/dataset'
import type { MarketStatus } from '#/contract/market-status'
import type { Period } from '#/contract/period'
import { STATUS_SEVERITY, marketKpis, scopeTrend } from './kpis'
import type { Scope } from './scope'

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

/**
 * The region the markets table narrows to for `scope`, or `null` for every market.
 *
 * A market or product narrows to its market's region rather than to one row: a single row
 * can't be compared or sorted, and the neighbours are what an analyst reads it against.
 * An unknown market id falls back to every market instead of an empty table.
 */
export function tableRegionId(dataset: Dataset, scope: Scope): string | null {
  switch (scope.level) {
    case 'portfolio':
      return null
    case 'region':
      return scope.regionId
    case 'market':
    case 'product':
      return dataset.markets.find((market) => market.id === scope.marketId)?.regionId ?? null
  }
}

/**
 * Each market's row for `period`, in dataset order: every market, or only those in `regionId`
 * when one is given (see `tableRegionId`).
 */
export function marketTableRows(
  dataset: Dataset,
  period: Period,
  regionId: string | null = null,
): Array<MarketTableRow> {
  const regionNames = new Map(dataset.regions.map((region) => [region.id, region.name]))
  const inRegion = marketKpis(dataset, period).filter(
    (entry) => regionId === null || entry.market.regionId === regionId,
  )

  return inRegion.map((entry) => ({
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
