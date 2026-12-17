/**
 * The analyst view's markets table: every market with every metric for the selected month,
 * sortable by any column, each name a drill link, with a 12-month revenue sparkline. Drilled
 * into a region, market or product it narrows to that region's markets, with the market in view
 * marked, so the table follows the selection like the other views. Markets
 * that match an active alert rule carry a compact `AlertMarker` (bell icon; the rule names are
 * read to screen readers and shown on hover) so the table still fits the column.
 *
 * TanStack Table (v9) owns only the sort: its sorted row model decides the row order and its
 * column API reports each column's direction. The markup is ours, built from the `ui` table
 * parts and rendered straight from each row's data, so the column definitions hold no React
 * and can live at module scope, stable across renders as TanStack asks. Cells that need the
 * locale or the drill actions read them from this component's props instead of from the table.
 */
import {
  createSortedRowModel,
  rowSortingFeature,
  sortFn_text,
  tableFeatures,
  useTable,
} from '@tanstack/react-table'
import type { SortingState } from '@tanstack/react-table'
import { useMemo, useState } from 'react'
import type { Dataset } from '#/contract/dataset'
import type { MarketAlert } from '#/domain/alerts'
import type { Period } from '#/contract/period'
import { formatCount, formatMoney, formatPercent, formatPeriod } from '#/domain/format'
import type { SupportedLocale } from '#/domain/format'
import { marketTableRows, tableRegionId } from '#/domain/market-rows'
import type { MarketTableRow } from '#/domain/market-rows'
import { scopeName } from '#/domain/scope'
import type { Scope } from '#/domain/scope'
import { Card, CardFootnote, CardTitle } from '#/ui/card'
import { cn } from '#/lib/utils'
import { StatusBadge } from '#/ui/status-badge'
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableRowHead,
} from '#/ui/table'
import { AlertMarker } from './alert-marker'
import type { DrillActions } from './drill'
import { DrillLink } from './drill-link'
import { RevenueSparkline } from './revenue-sparkline'
import { SortableHeader } from './sortable-header'
import type { SortDirection } from './sortable-header'

const features = tableFeatures({
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  sortFns: { text: sortFn_text },
})

/** The sortable columns, in display order. `label` is the header text; `end` marks numbers. */
const SORTABLE_COLUMNS = [
  { id: 'name', label: 'Market', align: 'start' },
  { id: 'region', label: 'Region', align: 'start' },
  { id: 'status', label: 'Status', align: 'start' },
  { id: 'revenue', label: 'Revenue', align: 'end' },
  { id: 'growth', label: 'Growth YoY', align: 'end' },
  { id: 'attainment', label: 'Attainment', align: 'end' },
  { id: 'share', label: 'Share', align: 'end' },
  { id: 'units', label: 'Units', align: 'end' },
] as const

type ColumnId = (typeof SORTABLE_COLUMNS)[number]['id']

// Each column's sort value. A market with no growth or attainment figure sorts last in both
// directions (`sortUndefined: 'last'`), so "lowest first" never starts with a blank. Status sorts
// by severity, so ascending puts off-track markets first.
const columns = [
  { id: 'name', accessorFn: (row: MarketTableRow) => row.name, sortFn: 'text' },
  { id: 'region', accessorFn: (row: MarketTableRow) => row.regionName, sortFn: 'text' },
  { id: 'status', accessorFn: (row: MarketTableRow) => row.statusSeverity },
  { id: 'revenue', accessorFn: (row: MarketTableRow) => row.revenue },
  { id: 'growth', accessorFn: (row: MarketTableRow) => row.growthPct, sortUndefined: 'last' },
  { id: 'attainment', accessorFn: (row: MarketTableRow) => row.attainmentPct, sortUndefined: 'last' },
  { id: 'share', accessorFn: (row: MarketTableRow) => row.sharePct },
  { id: 'units', accessorFn: (row: MarketTableRow) => row.units },
] satisfies Array<{
  id: ColumnId
  accessorFn: (row: MarketTableRow) => unknown
  sortFn?: 'text'
  sortUndefined?: 'last'
}>

/** Worst first: the question this table answers most often is "who is furthest off plan?". */
const DEFAULT_SORTING: SortingState = [{ id: 'attainment', desc: false }]

export interface MarketsTableProps {
  dataset: Dataset
  /** Where the dashboard is drilled to: a region, market or product narrows the rows. */
  scope: Scope
  period: Period
  /** The alert rules each market matches, keyed by market id (`alertsByMarket`). */
  alerts: ReadonlyMap<string, ReadonlyArray<MarketAlert>>
  locale: SupportedLocale
  actions: DrillActions
}

/** The figures for `period` of every market in view, sortable by column, with drill links. */
export function MarketsTable({ dataset, scope, period, alerts, locale, actions }: MarketsTableProps) {
  const regionId = tableRegionId(dataset, scope)
  const rows = useMemo(() => marketTableRows(dataset, period, regionId), [dataset, period, regionId])
  const currentMarketId = scope.level === 'market' || scope.level === 'product' ? scope.marketId : null
  // Local state on purpose: the sort is a reading preference, not part of what is being looked
  // at, so it doesn't go in the URL (which would make every shared link longer for no gain).
  const [sorting, setSorting] = useState<SortingState>(DEFAULT_SORTING)

  const table = useTable({
    features,
    columns,
    data: rows,
    state: { sorting },
    onSortingChange: setSorting,
    // Always sorted by something: a click flips the direction instead of clearing the sort.
    enableSortingRemoval: false,
    getRowId: (row) => row.marketId,
  })

  const currency = dataset.meta.currency
  const month = formatPeriod(period, locale)
  const title =
    regionId === null
      ? `All markets, ${month}`
      : `Every market in ${scopeName(dataset, { level: 'region', regionId })}, ${month}`

  return (
    <Card>
      <CardTitle>{title}</CardTitle>
      <Table>
        <TableCaption>{title}. Column headers sort the table; market names drill in.</TableCaption>
        <TableHeader>
          <TableRow>
            {SORTABLE_COLUMNS.map((columnInfo) => {
              const column = table.getColumn(columnInfo.id)
              return (
                <SortableHeader
                  key={columnInfo.id}
                  label={columnInfo.label}
                  align={columnInfo.align}
                  direction={directionOf(column?.getIsSorted() ?? false)}
                  onSort={() => column?.toggleSorting()}
                />
              )
            })}
            <TableHead>12-month trend</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {table.getRowModel().rows.map(({ original: row }) => (
            <TableRow key={row.marketId}>
              <TableRowHead>
                <span className="flex items-center gap-1.5">
                  <DrillLink
                    scope={{ level: 'market', marketId: row.marketId }}
                    actions={actions}
                    className={cn(
                      'text-action hover:text-action-hover hover:underline',
                      row.marketId === currentMarketId && 'font-semibold',
                    )}
                  >
                    {row.name}
                  </DrillLink>
                  {row.marketId === currentMarketId ? (
                    <span className="text-xs font-normal text-ink-muted">(in view)</span>
                  ) : null}
                  <AlertMarker alerts={alerts.get(row.marketId) ?? []} compact />
                </span>
              </TableRowHead>
              <TableCell className="text-ink-secondary">{row.regionName}</TableCell>
              <TableCell>
                <StatusBadge status={row.status} />
              </TableCell>
              <TableCell numeric>{formatMoney(row.revenue, { locale, currency, compact: true })}</TableCell>
              <TableCell numeric>{formatPercent(row.growthPct ?? null, { locale, signed: true })}</TableCell>
              <TableCell numeric>{formatPercent(row.attainmentPct ?? null, { locale })}</TableCell>
              <TableCell numeric>{formatPercent(row.sharePct, { locale })}</TableCell>
              <TableCell numeric>{formatCount(row.units, locale)}</TableCell>
              <TableCell>
                <RevenueSparkline points={row.trend} locale={locale} currency={currency} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <CardFootnote>
        {sortSummary(sorting)} Status and share are the latest figures in the data, whatever the month.
      </CardFootnote>
    </Card>
  )
}

function directionOf(sorted: false | 'asc' | 'desc'): SortDirection {
  if (sorted === 'asc') return 'ascending'
  if (sorted === 'desc') return 'descending'
  return 'none'
}

function sortSummary(sorting: SortingState): string {
  const active = sorting[0]
  const label = SORTABLE_COLUMNS.find((column) => column.id === active?.id)?.label
  if (active === undefined || label === undefined) return ''
  return `Sorted by ${label.toLowerCase()}, ${active.desc ? 'highest' : 'lowest'} first.`
}
