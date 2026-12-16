/**
 * GrowthHeatmap: year-on-year revenue growth for every market (rows, grouped by region) in
 * every month (columns), coloured on the map's diverging growth scale. Analyst view only.
 *
 * It is a real HTML table, so it is its own accessible alternative: no "View as table" toggle.
 * The grid has one Tab stop (roving tabindex): arrow keys, Home and End move between cells,
 * and Enter or a click shows that market and month on the dashboard in one history step.
 * Germany's March 2026 dip, the dataset's story, stands out as the one dark orange cell.
 */
import { useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import type { Dataset } from '#/contract/dataset'
import type { Period } from '#/contract/period'
import { NOT_AVAILABLE, formatPercent, formatPeriod } from '#/domain/format'
import type { SupportedLocale } from '#/domain/format'
import { growthHeatmap } from '#/domain/heatmap'
import type { HeatmapRow } from '#/domain/heatmap'
import type { Scope } from '#/domain/scope'
import { cn } from '#/lib/utils'
import { Card, CardFootnote, CardHeader, CardTitle } from '#/ui/card'
import { Table, TableBody, TableCaption, TableHead, TableHeader, TableRow, TableRowHead } from '#/ui/table'
import type { DrillActions } from './drill'
import { HeatmapCell } from './heatmap-cell'
import { monthHeading, nextPosition } from './heatmap-grid'
import type { GridPosition } from './heatmap-grid'
import { HeatmapLegend } from './heatmap-legend'

export interface GrowthHeatmapProps {
  dataset: Dataset
  /** The market in view (a market or product scope) has its row and current cell marked. */
  scope: Scope
  /** The month in view: its column heading is marked. */
  period: Period
  locale: SupportedLocale
  actions: DrillActions
}

/** The markets-by-months growth heat map, with keyboard navigation between cells. */
export function GrowthHeatmap({ dataset, scope, period, locale, actions }: GrowthHeatmapProps) {
  const heatmap = growthHeatmap(dataset)
  const rows = heatmap.groups.flatMap((group) => group.rows)
  const currentMarketId = scope.level === 'market' || scope.level === 'product' ? scope.marketId : null

  const [active, setActive] = useState<GridPosition>(() =>
    initialPosition(rows, heatmap.periods, currentMarketId, period),
  )
  const cellRefs = useRef(new Map<string, HTMLButtonElement>())

  const moveFocus = (event: KeyboardEvent<HTMLButtonElement>) => {
    const next = nextPosition(active, event.key, event.ctrlKey || event.metaKey, {
      rows: rows.length,
      columns: heatmap.periods.length,
    })
    // Enter and Space aren't moves: the button handles them as a click.
    if (next === null) return
    event.preventDefault()
    setActive(next)
    cellRefs.current.get(positionKey(next))?.focus()
  }

  // Each group's first row in the flat grid, so a cell knows its row for keyboard moves.
  const groupStartRows: Array<number> = []
  let rowsBefore = 0
  for (const group of heatmap.groups) {
    groupStartRows.push(rowsBefore)
    rowsBefore += group.rows.length
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Year-on-year growth by market and month</CardTitle>
      </CardHeader>
      <p className="-mt-1 text-xs text-ink-muted">
        Each cell is revenue growth against the same month a year earlier. Arrow keys move between cells;
        Enter shows that market and month.
      </p>

      <Table className="w-auto border-collapse text-xs">
        <TableCaption>
          Year-on-year revenue growth, markets grouped by region in rows, months in columns
        </TableCaption>
        <TableHeader className="bg-transparent">
          <TableRow className="border-0">
            <TableHead className="sticky left-0 z-20 bg-surface px-2 py-1">Market</TableHead>
            {heatmap.periods.map((columnPeriod, columnIndex) => {
              const heading = monthHeading(columnPeriod, locale, columnIndex === 0)
              const isCurrentColumn = columnPeriod === period
              return (
                <TableHead
                  key={columnPeriod}
                  className={cn(
                    'px-0.5 py-1 text-center align-bottom text-[11px] font-normal',
                    isCurrentColumn && 'font-bold text-ink underline decoration-2 underline-offset-4',
                  )}
                >
                  <span aria-hidden="true">
                    {heading.year === null ? null : (
                      <span className="block text-ink-muted">{heading.year}</span>
                    )}
                    {heading.month}
                  </span>
                  <span className="sr-only">{formatPeriod(columnPeriod, locale, 'long')}</span>
                </TableHead>
              )
            })}
          </TableRow>
        </TableHeader>

        {heatmap.groups.map((group, groupIndex) => (
          <TableBody key={group.region.id}>
            <TableRow className="border-0">
              <TableHead
                scope="rowgroup"
                colSpan={heatmap.periods.length + 1}
                className="sticky left-0 px-2 pt-3 pb-1 text-[11px] tracking-wide text-ink-muted uppercase"
              >
                {group.region.name}
              </TableHead>
            </TableRow>
            {group.rows.map((row, indexInGroup) => {
              const thisRow = (groupStartRows[groupIndex] ?? 0) + indexInGroup
              const isCurrentMarket = row.market.id === currentMarketId
              return (
                <TableRow key={row.market.id} className="border-0">
                  <TableRowHead
                    className={cn(
                      'sticky left-0 z-10 bg-surface px-2 py-0 text-xs font-normal whitespace-nowrap',
                      isCurrentMarket && 'font-semibold text-ink',
                    )}
                  >
                    {row.market.name}
                  </TableRowHead>
                  {row.cells.map((cell, column) => {
                    const position = { row: thisRow, column }
                    return (
                      <HeatmapCell
                        key={cell.period}
                        ref={(element) => {
                          if (element) cellRefs.current.set(positionKey(position), element)
                          else cellRefs.current.delete(positionKey(position))
                        }}
                        growthPct={cell.growthPct}
                        text={cellText(cell.growthPct, locale)}
                        label={cellLabel(
                          row.market.name,
                          cell.period,
                          spokenValue(cell.growthPct, locale),
                          cell.growthPct !== null,
                          locale,
                        )}
                        tabIndex={active.row === thisRow && active.column === column ? 0 : -1}
                        isCurrent={isCurrentMarket && cell.period === period}
                        onActivate={() =>
                          actions.showScopeAt({ level: 'market', marketId: row.market.id }, cell.period)
                        }
                        onKeyDown={moveFocus}
                        onFocus={() => setActive(position)}
                      />
                    )
                  })}
                </TableRow>
              )
            })}
          </TableBody>
        ))}
      </Table>

      <HeatmapLegend />
      <CardFootnote>
        Growth compares each month with the same month a year earlier, so seasonality cancels out.
      </CardFootnote>
    </Card>
  )
}

function positionKey(position: GridPosition): string {
  return `${position.row}:${position.column}`
}

/** Where Tab first lands: the market and month in view, or the latest month of the first market. */
function initialPosition(
  rows: ReadonlyArray<HeatmapRow>,
  periods: ReadonlyArray<Period>,
  currentMarketId: string | null,
  period: Period,
): GridPosition {
  const row = Math.max(
    0,
    rows.findIndex((candidate) => candidate.market.id === currentMarketId),
  )
  const column = periods.indexOf(period)
  return { row, column: column >= 0 ? column : periods.length - 1 }
}

/**
 * The number printed in a cell: signed whole percent without the sign, e.g. "-31". The "%"
 * is left to the legend and the spoken label, so 24 months fit across the card.
 */
function cellText(growthPct: number | null, locale: SupportedLocale): string {
  if (growthPct === null) return NOT_AVAILABLE
  return new Intl.NumberFormat(locale, { maximumFractionDigits: 0, signDisplay: 'exceptZero' }).format(
    Math.round(growthPct),
  )
}

/** The spoken value: the same whole number as the cell, with its percent sign. */
function spokenValue(growthPct: number | null, locale: SupportedLocale): string {
  return formatPercent(growthPct, { locale, signed: true, fractionDigits: 0 })
}

function cellLabel(
  marketName: string,
  period: Period,
  spokenText: string,
  hasValue: boolean,
  locale: SupportedLocale,
): string {
  const month = formatPeriod(period, locale, 'long')
  if (!hasValue) return `${marketName}, ${month}: ${spokenText}, no figure a year earlier`
  return `${marketName}, ${month}: ${spokenText} versus a year earlier`
}
