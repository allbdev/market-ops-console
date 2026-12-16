/** Stories for SeriesMarker: the four point shapes used by the radar. */
import preview from '../../.storybook/preview'
import { COMPARE_SERIES } from './compare-series'
import { SeriesMarker } from './series-marker'

const meta = preview.meta({
  component: SeriesMarker,
  args: { shape: 'circle', x: 12, y: 12, colour: 'var(--compare-1)', radius: 6 },
  render: (args) => (
    <svg width="24" height="24" aria-hidden="true">
      <SeriesMarker {...args} />
    </svg>
  ),
})

export const Circle = meta.story({})
export const Square = meta.story({ args: { shape: 'square', colour: 'var(--compare-2)' } })
export const Triangle = meta.story({ args: { shape: 'triangle', colour: 'var(--compare-3)' } })
export const Diamond = meta.story({ args: { shape: 'diamond', colour: 'var(--compare-4)' } })

export const AllShapes = meta.story({
  render: () => (
    <svg width="120" height="24" aria-hidden="true">
      {COMPARE_SERIES.map((style, index) => (
        <SeriesMarker
          key={style.shape}
          shape={style.shape}
          x={15 + index * 30}
          y={12}
          colour={style.colour}
          radius={6}
        />
      ))}
    </svg>
  ),
})
