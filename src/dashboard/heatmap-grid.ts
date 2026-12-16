/**
 * Pure helpers for the growth heat map: the colour of each cell, where the arrow keys move
 * focus, and the short month headings. No React, so each rule is unit tested on its own.
 *
 * Colours reuse the map's growth scale (`MAP_SCALES.growth`), so the same orange or blue means
 * the same growth on the map and in the heat map.
 */
import type { Period } from '#/contract/period'
import type { SupportedLocale } from '#/domain/format'
import { MAP_SCALES, bandIndex } from './map-scale'

export const HEATMAP_SCALE = MAP_SCALES.growth

/**
 * The bands dark enough to need white text: the darkest orange (diverging-1) and the darkest
 * blue (diverging-6). Ink on every other band. Checked against 4.5:1 in heatmap-grid.test.ts.
 */
const BANDS_WITH_WHITE_TEXT = new Set([0, HEATMAP_SCALE.edges.length])

export interface CellTone {
  backgroundClass: string
  textClass: string
}

/** The background and text classes for a cell's growth; grey for a cell with no value. */
export function cellTone(growthPct: number | null): CellTone {
  if (growthPct === null) return { backgroundClass: 'bg-surface-subtle', textClass: 'text-ink-muted' }
  const band = bandIndex(growthPct, HEATMAP_SCALE.edges)
  return {
    backgroundClass: HEATMAP_SCALE.swatchClasses[band] ?? 'bg-surface-subtle',
    textClass: BANDS_WITH_WHITE_TEXT.has(band) ? 'text-white' : 'text-ink',
  }
}

/** A cell's place in the grid: row across all region groups, column = period index. */
export interface GridPosition {
  row: number
  column: number
}

export interface GridSize {
  rows: number
  columns: number
}

/**
 * Where focus goes for a key press, or `null` when the key doesn't move it. Arrows stop at the
 * edges instead of wrapping, so a user always knows where they are; Home and End go to the
 * start and end of the row, and with Ctrl to the first and last cell of the grid.
 */
export function nextPosition(
  position: GridPosition,
  key: string,
  withCtrl: boolean,
  size: GridSize,
): GridPosition | null {
  const lastRow = size.rows - 1
  const lastColumn = size.columns - 1
  switch (key) {
    case 'ArrowLeft':
      return { ...position, column: Math.max(0, position.column - 1) }
    case 'ArrowRight':
      return { ...position, column: Math.min(lastColumn, position.column + 1) }
    case 'ArrowUp':
      return { ...position, row: Math.max(0, position.row - 1) }
    case 'ArrowDown':
      return { ...position, row: Math.min(lastRow, position.row + 1) }
    case 'Home':
      return withCtrl ? { row: 0, column: 0 } : { ...position, column: 0 }
    case 'End':
      return withCtrl ? { row: lastRow, column: lastColumn } : { ...position, column: lastColumn }
    default:
      return null
  }
}

/**
 * The short heading for a month column: the month abbreviation, plus the year on the first
 * column and on every January, so 24 narrow columns stay readable without repeating the year.
 */
export function monthHeading(
  period: Period,
  locale: SupportedLocale,
  isFirstColumn: boolean,
): { month: string; year: string | null } {
  const [year, month] = period.split('-').map(Number)
  const date = new Date(Date.UTC(year ?? 1970, (month ?? 1) - 1, 1))
  const monthName = new Intl.DateTimeFormat(locale, { month: 'short', timeZone: 'UTC' }).format(date)
  const showYear = isFirstColumn || month === 1
  return { month: monthName, year: showYear ? String(year) : null }
}
