/**
 * RevenueSparkline: a tiny line of a market's recent revenue, for a table cell.
 *
 * The line is decorative (hidden from screen readers) and its scale is the market's own range,
 * so it shows shape (a dip, a climb), not size. What it means is also written out for screen
 * readers: the first and last month with their revenue.
 */
import type { Period } from '#/contract/period'
import { formatMoney, formatPeriod } from '#/domain/format'
import type { SupportedLocale } from '#/domain/format'
import type { RevenuePoint } from '#/domain/market-rows'

export interface RevenueSparklineProps {
  /** Revenue by month, oldest first. */
  points: ReadonlyArray<RevenuePoint>
  locale: SupportedLocale
  currency: string
  width?: number
  height?: number
}

const PADDING = 2

/** A small revenue line with a screen-reader summary. Renders nothing without data. */
export function RevenueSparkline({
  points,
  locale,
  currency,
  width = 96,
  height = 24,
}: RevenueSparklineProps) {
  const first = points[0]
  const last = points.at(-1)
  if (first === undefined || last === undefined) return null

  return (
    <span className="inline-flex">
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
        <polyline
          points={linePoints(points, width, height)}
          fill="none"
          stroke="var(--series-actual)"
          strokeWidth="1.5"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
      </svg>
      <span className="sr-only">{summary(first, last, locale, currency)}</span>
    </span>
  )
}

function summary(first: RevenuePoint, last: RevenuePoint, locale: SupportedLocale, currency: string): string {
  const describe = (point: { period: Period; revenue: number }) =>
    `${formatMoney(point.revenue, { locale, currency, compact: true })} in ${formatPeriod(point.period, locale)}`
  return `Revenue from ${describe(first)} to ${describe(last)}`
}

function linePoints(points: ReadonlyArray<RevenuePoint>, width: number, height: number): string {
  const revenues = points.map((point) => point.revenue)
  const low = Math.min(...revenues)
  const high = Math.max(...revenues)
  const xStep = points.length > 1 ? (width - PADDING * 2) / (points.length - 1) : 0
  // A flat line sits in the middle instead of dividing by zero.
  const yFor = (revenue: number) =>
    high === low ? height / 2 : PADDING + (1 - (revenue - low) / (high - low)) * (height - PADDING * 2)

  return points.map((point, index) => `${PADDING + index * xStep},${yFor(point.revenue)}`).join(' ')
}
