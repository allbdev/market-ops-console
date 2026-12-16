/**
 * The revenue trend card: the scope's revenue over all 24 months (actual, forecast, prior
 * year) in a `ChartFrame`, with the legend, the written anomaly notes, and the table
 * alternative.
 *
 * A layout component. The chart is `TrendChart`, the table `TrendTable`, the key `TrendLegend`.
 * Anomalies get a diamond on the chart and a dated note under it, so they are never shown by
 * colour or shape alone.
 */
import { lazy, Suspense } from 'react'
import type { Dataset } from '#/contract/dataset'
import type { Period } from '#/contract/period'
import { formatMoney, formatPeriod } from '#/domain/format'
import type { SupportedLocale } from '#/domain/format'
import { anomaliesInScope } from '#/domain/insights'
import { scopeTrend } from '#/domain/kpis'
import type { TrendPoint } from '#/domain/kpis'
import { scopeName } from '#/domain/scope'
import type { Scope } from '#/domain/scope'
import { ChartFrame } from '#/ui/chart-frame'
import { Skeleton } from '#/ui/skeleton'
import { AnomalyDiamond } from './anomaly-diamond'
import type { DrillActions } from './drill'
import { TrendLegend } from './trend-legend'
import { TrendTable } from './trend-table'

// Loaded as its own chunk, so the first paint doesn't wait for the charting library. The server
// still renders it into the HTML; the skeleton only shows on a client-side visit that gets here
// before the chunk has loaded.
const TrendChart = lazy(() => import('./trend-chart').then((module) => ({ default: module.TrendChart })))

export interface RevenueTrendProps {
  dataset: Dataset
  scope: Scope
  period: Period
  locale: SupportedLocale
  actions: DrillActions
}

/** The revenue trend card: legend, chart, anomaly notes and the table alternative. */
export function RevenueTrend({ dataset, scope, period, locale, actions }: RevenueTrendProps) {
  const trend = scopeTrend(dataset, scope)
  const anomalies = anomaliesInScope(dataset, scope)
  const currency = dataset.meta.currency
  const first = dataset.meta.periods[0]
  const last = dataset.meta.periods.at(-1)
  const range = first && last ? `${formatPeriod(first, locale)} to ${formatPeriod(last, locale)}` : ''

  return (
    <ChartFrame
      title={`${scopeName(dataset, scope)} revenue, ${range}`}
      actions={<TrendLegend />}
      table={
        <TrendTable
          trend={trend}
          period={period}
          locale={locale}
          currency={currency}
          onSelectPeriod={actions.selectPeriod}
        />
      }
      footnote={
        <>
          Click a month to show it across the dashboard.
          {anomalies.map(({ market, anomaly }) => (
            <span
              key={`${market.id}-${anomaly.period}`}
              className="mt-1 flex items-center gap-1.5 text-ink-secondary"
            >
              <AnomalyDiamond />
              {formatPeriod(anomaly.period, locale)}, {market.name}: {anomaly.note}
            </span>
          ))}
        </>
      }
    >
      <Suspense fallback={<Skeleton label="Loading the revenue chart" className="h-60" />}>
        <TrendChart
          trend={trend}
          period={period}
          locale={locale}
          currency={currency}
          anomalyPeriods={new Set(anomalies.map(({ anomaly }) => anomaly.period))}
          summary={trendSummary(trend, scopeName(dataset, scope), locale, currency)}
          onSelectPeriod={actions.selectPeriod}
        />
      </Suspense>
    </ChartFrame>
  )
}

/** A one-sentence description of the trend, for screen readers. */
export function trendSummary(
  trend: Array<TrendPoint>,
  name: string,
  locale: SupportedLocale,
  currency: string,
): string {
  const start = trend[0]
  const end = trend.at(-1)
  if (!start || !end) return `${name} revenue: no data.`
  const money = (value: number) => formatMoney(value, { locale, currency, compact: true })
  return `Line chart of ${name} revenue, from ${money(start.actual)} in ${formatPeriod(start.period, locale, 'long')} to ${money(end.actual)} in ${formatPeriod(end.period, locale, 'long')}, with forecast and prior year for comparison. The table view lists every month.`
}
