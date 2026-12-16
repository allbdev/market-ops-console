/**
 * SeriesMarker: the point shape of one compared market (circle, square, triangle or diamond),
 * drawn inside an existing SVG. Used for the radar's points and the legend's line samples, so
 * both show exactly the same shape.
 */
import type { SeriesShapeName } from './compare-series'

export interface SeriesMarkerProps {
  shape: SeriesShapeName
  /** Centre of the shape, in the parent SVG's coordinates. */
  x: number
  y: number
  colour: string
  /** Half the shape's width, in SVG units. */
  radius?: number
}

/** One point shape as an SVG element. Decorative: render it inside an `aria-hidden` SVG. */
export function SeriesMarker({ shape, x, y, colour, radius = 3.5 }: SeriesMarkerProps) {
  switch (shape) {
    case 'circle':
      return <circle cx={x} cy={y} r={radius} fill={colour} />
    case 'square':
      return <rect x={x - radius} y={y - radius} width={radius * 2} height={radius * 2} fill={colour} />
    case 'triangle':
      return (
        <path
          d={`M${x},${y - radius * 1.2} L${x + radius * 1.15},${y + radius * 0.9} L${x - radius * 1.15},${y + radius * 0.9} Z`}
          fill={colour}
        />
      )
    case 'diamond':
      return (
        <path
          d={`M${x},${y - radius * 1.3} L${x + radius * 1.3},${y} L${x},${y + radius * 1.3} L${x - radius * 1.3},${y} Z`}
          fill={colour}
        />
      )
  }
}
