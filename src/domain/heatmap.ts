/**
 * The growth heat map's grid: every market (rows, grouped by region) against every period
 * (columns), each cell holding year-on-year revenue growth. Pure data for the HeatMap
 * component; no React and no I/O.
 */
import type { Dataset, Market, Region } from '#/contract/dataset'
import type { Period } from '#/contract/period'
import { scopeTrend } from './kpis'

export interface HeatmapCell {
  period: Period
  /** Growth against the same month a year earlier, in percent. `null` without a prior-year base. */
  growthPct: number | null
}

export interface HeatmapRow {
  market: Market
  /** One cell per period, in the same order as `GrowthHeatmap.periods`. */
  cells: Array<HeatmapCell>
}

export interface HeatmapGroup {
  region: Region
  rows: Array<HeatmapRow>
}

export interface GrowthHeatmap {
  /** The columns, oldest first. */
  periods: Array<Period>
  /** Rows grouped by region, regions and markets in dataset order. */
  groups: Array<HeatmapGroup>
}

/** Builds the growth heat map for every market and period in the dataset. */
export function growthHeatmap(dataset: Dataset): GrowthHeatmap {
  const periods = [...dataset.meta.periods]

  const groups = dataset.regions.map((region) => ({
    region,
    rows: dataset.markets
      .filter((market) => market.regionId === region.id)
      .map((market) => {
        const byPeriod = new Map(
          scopeTrend(dataset, { level: 'market', marketId: market.id }).map((point) => [point.period, point]),
        )
        return {
          market,
          cells: periods.map((period) => ({ period, growthPct: byPeriod.get(period)?.growthPct ?? null })),
        }
      }),
  }))

  return { periods, groups }
}
