/**
 * The map's colour scales: for each metric, the band edges, the legend labels and the colour
 * of each band. Pure data and pure functions, no React, so the binning is unit tested.
 *
 * Attainment and growth use a diverging scale (orange below the midpoint, blue above), because
 * both have a meaningful middle: 100% of forecast, and zero growth. Share has no middle, so it
 * uses a sequential blue scale. Bands come from the design canvas; they are fixed rather than
 * fitted to the data, so the same colour means the same thing in every period.
 */
import type { Dataset } from '#/contract/dataset'
import type { Period } from '#/contract/period'
import { marketKpis } from '#/domain/kpis'
import type { MapMetric } from '#/state/view-state'

export interface MapScale {
  title: string
  /** Band edges, ascending. A value equal to an edge falls in the band above it. */
  edges: Array<number>
  /** One label per band, for the legend. */
  labels: Array<string>
  /** One Tailwind fill class per band (design tokens), lowest band first. */
  fillClasses: Array<string>
  /** One Tailwind background class per band, for the legend swatches. */
  swatchClasses: Array<string>
}

const DIVERGING_FILLS = [
  'fill-diverging-1',
  'fill-diverging-2',
  'fill-diverging-3',
  'fill-diverging-4',
  'fill-diverging-5',
  'fill-diverging-6',
]
const DIVERGING_SWATCHES = [
  'bg-diverging-1',
  'bg-diverging-2',
  'bg-diverging-3',
  'bg-diverging-4',
  'bg-diverging-5',
  'bg-diverging-6',
]

export const MAP_SCALES: Record<MapMetric, MapScale> = {
  attainment: {
    title: 'Forecast attainment',
    edges: [94, 97, 100, 102, 104],
    labels: ['<94%', '94', '97', '100', '102', '>104%'],
    fillClasses: DIVERGING_FILLS,
    swatchClasses: DIVERGING_SWATCHES,
  },
  growth: {
    title: 'Growth vs prior year',
    edges: [-5, 0, 3, 8, 12],
    labels: ['<−5%', '−5', '0', '3', '8', '>12%'],
    fillClasses: DIVERGING_FILLS,
    swatchClasses: DIVERGING_SWATCHES,
  },
  share: {
    title: 'Market share',
    edges: [10, 20, 30],
    labels: ['<10%', '10', '20', '>30%'],
    fillClasses: ['fill-sequential-1', 'fill-sequential-2', 'fill-sequential-3', 'fill-sequential-4'],
    swatchClasses: ['bg-sequential-1', 'bg-sequential-2', 'bg-sequential-3', 'bg-sequential-4'],
  },
}

/** Fill for a market with no value (no forecast or no prior-year base): the "no data" grey. */
export const NO_VALUE_FILL = 'fill-surface-subtle'

/** The band a value falls in: 0 for below the first edge, `edges.length` for above the last. */
export function bandIndex(value: number, edges: ReadonlyArray<number>): number {
  let index = 0
  while (index < edges.length && value >= (edges[index] ?? Infinity)) index++
  return index
}

/** The fill class for a value on a scale, or the "no data" fill when there is no value. */
export function fillFor(value: number | null, scale: MapScale): string {
  if (value === null) return NO_VALUE_FILL
  return scale.fillClasses[bandIndex(value, scale.edges)] ?? NO_VALUE_FILL
}

/**
 * Each market's value for the map metric in a period, keyed by market id.
 *
 * Attainment and growth come from the fact table for the selected period. Market share is
 * external data the dataset only has for the latest period, so it doesn't change with the
 * period; the map's legend says so.
 */
export function mapValues(dataset: Dataset, metric: MapMetric, period: Period): Map<string, number | null> {
  return new Map(
    marketKpis(dataset, period).map((entry) => {
      const value =
        metric === 'attainment'
          ? entry.attainmentPct
          : metric === 'growth'
            ? entry.growthPct
            : entry.market.kpis.sharePct
      return [entry.market.id, value]
    }),
  )
}
