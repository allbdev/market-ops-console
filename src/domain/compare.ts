/**
 * The radar comparison: which markets are compared, and where each sits on four axes
 * (revenue, year-on-year growth, forecast attainment, market share). Pure functions over the
 * dataset, no React and no I/O.
 *
 * Only markets are compared, not regions: market share is external data that exists per
 * market, and a region's "share" would be a number we made up.
 *
 * Each axis is scaled from the lowest to the highest value any market reaches in any period,
 * so the scales are fixed: a shape only moves when its numbers move, never because the period
 * changed which market happens to be the maximum.
 */
import type { Dataset } from '#/contract/dataset'
import type { Period } from '#/contract/period'
import { marketKpis, scopeKpis, scopeTrend } from './kpis'
import type { Scope } from './scope'

/** The radar compares at most this many markets; more shapes become unreadable. */
export const MAX_COMPARED = 4

export const RADAR_AXES = ['revenue', 'growth', 'attainment', 'share'] as const
export type RadarAxis = (typeof RADAR_AXES)[number]

/** The range an axis covers: `min` sits at the centre of the radar, `max` at the edge. */
export interface AxisScale {
  min: number
  max: number
}

export type RadarScales = Record<RadarAxis, AxisScale>

/** One market on the radar: its real values (for labels and the table) and 0 to 100 scores. */
export interface RadarProfile {
  marketId: string
  name: string
  /** Revenue in the dataset's currency; growth, attainment and share in percent. */
  values: Record<RadarAxis, number | null>
  /** Position on each axis, 0 (centre) to 100 (edge). A missing value scores 0. */
  scores: Record<RadarAxis, number>
}

/**
 * The markets to compare: the ids from the URL that exist (in order, no duplicates, at most
 * `MAX_COMPARED`), or a sensible default when the URL names none.
 *
 * The default puts the market in view first, then its largest neighbours in the same region;
 * in a region, its largest markets; at the portfolio, the largest markets overall. "Largest"
 * means revenue in `period`.
 */
export function comparedMarketIds(
  dataset: Dataset,
  requestedIds: ReadonlyArray<string>,
  scope: Scope,
  period: Period,
): Array<string> {
  const knownIds = new Set(dataset.markets.map((market) => market.id))
  const fromUrl = [...new Set(requestedIds)].filter((id) => knownIds.has(id)).slice(0, MAX_COMPARED)
  if (fromUrl.length > 0) return fromUrl
  return defaultComparison(dataset, scope, period)
}

function defaultComparison(dataset: Dataset, scope: Scope, period: Period): Array<string> {
  const byRevenue = marketKpis(dataset, period).sort((a, b) => b.actual - a.actual)

  if (scope.level === 'portfolio') {
    return byRevenue.slice(0, MAX_COMPARED).map((entry) => entry.market.id)
  }
  if (scope.level === 'region') {
    return byRevenue
      .filter((entry) => entry.market.regionId === scope.regionId)
      .slice(0, MAX_COMPARED)
      .map((entry) => entry.market.id)
  }

  const focusId = scope.marketId
  const regionId = dataset.markets.find((market) => market.id === focusId)?.regionId
  const neighbours = byRevenue
    .filter((entry) => entry.market.regionId === regionId && entry.market.id !== focusId)
    .map((entry) => entry.market.id)
  const fromOtherRegions = byRevenue
    .filter((entry) => entry.market.regionId !== regionId)
    .map((entry) => entry.market.id)
  // A small region (Latin America has two markets) is topped up with the largest markets elsewhere.
  return [focusId, ...neighbours, ...fromOtherRegions].slice(0, MAX_COMPARED)
}

/** The fixed range of each axis, over every market and every period in the dataset. */
export function radarScales(dataset: Dataset): RadarScales {
  const revenues: Array<number> = []
  const growths: Array<number> = []
  const attainments: Array<number> = []

  for (const market of dataset.markets) {
    for (const point of scopeTrend(dataset, { level: 'market', marketId: market.id })) {
      revenues.push(point.actual)
      if (point.growthPct !== null) growths.push(point.growthPct)
      if (point.attainmentPct !== null) attainments.push(point.attainmentPct)
    }
  }
  const shares = dataset.markets.map((market) => market.kpis.sharePct)

  return {
    // Revenue and share start at zero: a radar spoke reads as "how much", and a cut-off origin
    // would make a small market look like nothing.
    revenue: { min: 0, max: Math.max(...revenues) },
    growth: { min: Math.min(...growths), max: Math.max(...growths) },
    attainment: { min: Math.min(...attainments), max: Math.max(...attainments) },
    share: { min: 0, max: Math.max(...shares) },
  }
}

/** Where one market sits on each axis in `period`. */
export function radarProfile(
  dataset: Dataset,
  marketId: string,
  period: Period,
  scales: RadarScales,
): RadarProfile {
  const kpis = scopeKpis(dataset, { level: 'market', marketId }, period)
  const market = dataset.markets.find((candidate) => candidate.id === marketId)

  const values: Record<RadarAxis, number | null> = {
    revenue: kpis.actual,
    growth: kpis.growthPct,
    attainment: kpis.attainmentPct,
    // Share is a single figure for the latest period: the data has no share history.
    share: market?.kpis.sharePct ?? null,
  }

  return {
    marketId,
    name: kpis.name,
    values,
    scores: {
      revenue: scoreOn(values.revenue, scales.revenue),
      growth: scoreOn(values.growth, scales.growth),
      attainment: scoreOn(values.attainment, scales.attainment),
      share: scoreOn(values.share, scales.share),
    },
  }
}

function scoreOn(value: number | null, scale: AxisScale): number {
  if (value === null || scale.max === scale.min) return 0
  const score = ((value - scale.min) / (scale.max - scale.min)) * 100
  return Math.min(100, Math.max(0, score))
}
