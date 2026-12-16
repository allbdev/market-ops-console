/** Tests for SeriesMarker: one SVG element per shape, centred where asked. */
import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { SeriesMarker } from './series-marker'

function renderShape(shape: 'circle' | 'square' | 'triangle' | 'diamond') {
  return render(
    <svg>
      <SeriesMarker shape={shape} x={10} y={20} colour="red" />
    </svg>,
  ).container
}

describe('SeriesMarker', () => {
  it('draws a circle at the given centre', () => {
    const circle = renderShape('circle').querySelector('circle')
    expect(circle).toHaveAttribute('cx', '10')
    expect(circle).toHaveAttribute('cy', '20')
  })

  it('draws a square as a rect, and a triangle and a diamond as paths', () => {
    expect(renderShape('square').querySelector('rect')).toHaveAttribute('fill', 'red')
    expect(renderShape('triangle').querySelector('path')?.getAttribute('d')).toMatch(/Z$/)
    expect(renderShape('diamond').querySelector('path')?.getAttribute('d')).not.toBe(
      renderShape('triangle').querySelector('path')?.getAttribute('d'),
    )
  })
})
