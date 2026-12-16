/** Tests for the compare series styles: four distinct looks, never colour alone. */
import { describe, expect, it } from 'vitest'
import { COMPARE_SERIES, compareSeriesStyle } from './compare-series'

describe('compareSeriesStyle', () => {
  it('gives each of the four slots its own colour, line style and point shape', () => {
    expect(new Set(COMPARE_SERIES.map((style) => style.colour)).size).toBe(4)
    expect(new Set(COMPARE_SERIES.map((style) => style.dash)).size).toBe(4)
    expect(new Set(COMPARE_SERIES.map((style) => style.shape)).size).toBe(4)
  })

  it('wraps around past the last slot', () => {
    expect(compareSeriesStyle(4)).toEqual(compareSeriesStyle(0))
  })
})
