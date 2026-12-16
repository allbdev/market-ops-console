/**
 * TrendTable: the revenue trend as a table, the accessible alternative to the chart. Every
 * month is a row, and its month is a button that selects it, like clicking the chart: this is
 * the keyboard route to picking a period from the trend.
 */
import type { Period } from '#/contract/period'
import { formatMoney, formatPercent, formatPeriod } from '#/domain/format'
import type { SupportedLocale } from '#/domain/format'
import type { TrendPoint } from '#/domain/kpis'
import { Button } from '#/ui/button'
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

export interface TrendTableProps {
  trend: Array<TrendPoint>
  /** The month in view, highlighted and marked `aria-current="date"`. */
  period: Period
  locale: SupportedLocale
  currency: string
  onSelectPeriod: (period: Period) => void
}

/** Every month as a row, with actual, forecast, attainment, prior year and growth. */
export function TrendTable({ trend, period, locale, currency, onSelectPeriod }: TrendTableProps) {
  const money = (value: number) => formatMoney(value, { locale, currency })
  return (
    <Table>
      <TableCaption>Revenue by month: actual, forecast, attainment, prior year and growth.</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Month</TableHead>
          <TableHead align="end">Actual</TableHead>
          <TableHead align="end">Forecast</TableHead>
          <TableHead align="end">Attainment</TableHead>
          <TableHead align="end">Prior year</TableHead>
          <TableHead align="end">Growth YoY</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {trend.map((point) => (
          <TableRow
            key={point.period}
            className="first:border-t aria-selected:bg-action-soft"
            aria-selected={point.period === period}
          >
            <TableRowHead className="py-1.5">
              <Button
                variant="link"
                size="inline"
                onClick={() => onSelectPeriod(point.period)}
                aria-current={point.period === period ? 'date' : undefined}
                className="p-0 text-sm aria-[current=date]:font-semibold aria-[current=date]:text-ink"
              >
                {formatPeriod(point.period, locale)}
              </Button>
            </TableRowHead>
            <TableCell numeric className="py-1.5">
              {money(point.actual)}
            </TableCell>
            <TableCell numeric className="py-1.5">
              {money(point.forecast)}
            </TableCell>
            <TableCell numeric className="py-1.5">
              {formatPercent(point.attainmentPct, { locale })}
            </TableCell>
            <TableCell numeric className="py-1.5">
              {money(point.priorYear)}
            </TableCell>
            <TableCell numeric className="py-1.5">
              {formatPercent(point.growthPct, { locale, signed: true })}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
