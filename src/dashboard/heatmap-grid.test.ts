/** Tests for the heat map's pure helpers: cell colours (with contrast), keyboard moves, headings. */
import { describe, expect, it } from 'vitest'
import { cellTone, monthHeading, nextPosition } from './heatmap-grid'

/** The band colours from src/styles.css, lowest band first, and the text colours. */
const BAND_HEX = ['#c2410c', '#f08a4b', '#fbd5b8', '#c9d8f7', '#7fa0e8', '#2f5fd6']
const TEXT_HEX: Record<string, string> = { 'text-white': '#ffffff', 'text-ink': '#12161f' }

function luminance(hex: string): number {
  const channels = [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16) / 255)
  const [red = 0, green = 0, blue = 0] = channels.map((value) =>
    value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4,
  )
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue
}

function contrast(first: string, second: string): number {
  const [lighter, darker] = [luminance(first), luminance(second)].sort((a, b) => b - a)
  return ((lighter ?? 0) + 0.05) / ((darker ?? 0) + 0.05)
}

describe('cellTone', () => {
  // One growth value inside each band of the growth scale (edges -5, 0, 3, 8, 12).
  const valuePerBand = [-20, -2, 1, 5, 10, 15]

  it('gives every band text with at least 4.5:1 contrast', () => {
    valuePerBand.forEach((value, band) => {
      const tone = cellTone(value)
      expect(tone.backgroundClass).toBe(`bg-diverging-${band + 1}`)
      const textHex = TEXT_HEX[tone.textClass]
      expect(textHex).toBeDefined()
      expect(contrast(BAND_HEX[band] ?? '', textHex ?? '')).toBeGreaterThanOrEqual(4.5)
    })
  })

  it('greys out a cell without a prior-year figure', () => {
    expect(cellTone(null)).toEqual({ backgroundClass: 'bg-surface-subtle', textClass: 'text-ink-muted' })
  })
})

describe('nextPosition', () => {
  const size = { rows: 13, columns: 24 }

  it('moves one cell with the arrows and stops at the edges', () => {
    expect(nextPosition({ row: 2, column: 5 }, 'ArrowRight', false, size)).toEqual({ row: 2, column: 6 })
    expect(nextPosition({ row: 2, column: 5 }, 'ArrowUp', false, size)).toEqual({ row: 1, column: 5 })
    expect(nextPosition({ row: 0, column: 0 }, 'ArrowLeft', false, size)).toEqual({ row: 0, column: 0 })
    expect(nextPosition({ row: 12, column: 23 }, 'ArrowDown', false, size)).toEqual({ row: 12, column: 23 })
  })

  it('jumps to the row ends with Home and End, and to the grid corners with Ctrl', () => {
    expect(nextPosition({ row: 4, column: 9 }, 'Home', false, size)).toEqual({ row: 4, column: 0 })
    expect(nextPosition({ row: 4, column: 9 }, 'End', false, size)).toEqual({ row: 4, column: 23 })
    expect(nextPosition({ row: 4, column: 9 }, 'Home', true, size)).toEqual({ row: 0, column: 0 })
    expect(nextPosition({ row: 4, column: 9 }, 'End', true, size)).toEqual({ row: 12, column: 23 })
  })

  it('ignores other keys', () => {
    expect(nextPosition({ row: 0, column: 0 }, 'a', false, size)).toBeNull()
  })
})

describe('monthHeading', () => {
  it('shows the year on the first column and on January only', () => {
    expect(monthHeading('2024-06', 'en-US', true)).toEqual({ month: 'Jun', year: '2024' })
    expect(monthHeading('2024-07', 'en-US', false)).toEqual({ month: 'Jul', year: null })
    expect(monthHeading('2025-01', 'en-US', false)).toEqual({ month: 'Jan', year: '2025' })
  })
})
