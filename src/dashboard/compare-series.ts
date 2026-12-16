/**
 * How each compared market is drawn on the radar: a colour, a line style and a point shape.
 *
 * Up to four markets are compared, and they are told apart by all three, never by colour
 * alone (WCAG 1.4.1). The colours are the `--compare-*` design tokens. Pure data, no React.
 */
import type { RadarAxis } from '#/domain/compare'

export type SeriesShapeName = 'circle' | 'square' | 'triangle' | 'diamond'

export interface CompareSeriesStyle {
  /** A CSS colour, read from the design tokens so it follows the theme. */
  colour: string
  /** SVG `stroke-dasharray`; `undefined` for a solid line. */
  dash: string | undefined
  shape: SeriesShapeName
}

/** One style per comparison slot, in the order markets were added. */
export const COMPARE_SERIES: ReadonlyArray<CompareSeriesStyle> = [
  { colour: 'var(--compare-1)', dash: undefined, shape: 'circle' },
  { colour: 'var(--compare-2)', dash: '6 4', shape: 'square' },
  { colour: 'var(--compare-3)', dash: '2 3', shape: 'triangle' },
  { colour: 'var(--compare-4)', dash: '8 3 2 3', shape: 'diamond' },
]

/** The style for the market in slot `index`. Wraps around, though the radar caps at four. */
export function compareSeriesStyle(index: number): CompareSeriesStyle {
  const style = COMPARE_SERIES[index % COMPARE_SERIES.length]
  // The modulo keeps the index inside the array, so this only guards the type.
  if (style === undefined) throw new Error(`No compare series style for index ${index}`)
  return style
}

/** How each radar axis is labelled on the chart and in the table. */
export const RADAR_AXIS_LABELS: Record<RadarAxis, string> = {
  revenue: 'Revenue',
  growth: 'Growth vs prior year',
  attainment: 'Forecast attainment',
  share: 'Market share (latest)',
}
