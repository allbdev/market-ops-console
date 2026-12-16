/**
 * SeriesSwatch: a short line sample for one compared market, with its colour, line style and
 * point shape, as shown in the radar's legend. Decorative: the legend prints the market name.
 */
import { compareSeriesStyle } from './compare-series'
import { SeriesMarker } from './series-marker'

export interface SeriesSwatchProps {
  /** The market's comparison slot (0 to 3), which picks its style. */
  index: number
}

/** A 28x12 line sample with the slot's point shape in the middle. */
export function SeriesSwatch({ index }: SeriesSwatchProps) {
  const style = compareSeriesStyle(index)
  return (
    <svg width="28" height="12" viewBox="0 0 28 12" aria-hidden="true" className="shrink-0">
      <line x1="1" y1="6" x2="27" y2="6" stroke={style.colour} strokeWidth="2" strokeDasharray={style.dash} />
      <SeriesMarker shape={style.shape} x={14} y={6} colour={style.colour} />
    </svg>
  )
}
