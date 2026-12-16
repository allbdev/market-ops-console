/**
 * The dashboard body for one scope and period: heading, headline tiles, the map beside the
 * "needs attention" list, the revenue trend, and the breakdown one level down.
 *
 * A layout component only: every number comes from `domain/`, and navigation goes through the
 * `DrillActions` the page passes in. Each section is its own component, and each chart sits in
 * a `ChartFrame` with its own error boundary, so one failure doesn't blank the page.
 */
import type { Dataset } from '#/contract/dataset'
import type { Period } from '#/contract/period'
import { formatPeriod } from '#/domain/format'
import type { SupportedLocale } from '#/domain/format'
import { attentionInScope, marketsInScope } from '#/domain/insights'
import { scopeName } from '#/domain/scope'
import type { Scope } from '#/domain/scope'
import type { MapMetric } from '#/state/view-state'
import { BreakdownTable } from './breakdown-table'
import type { DrillActions } from './drill'
import { KpiTiles } from './kpi-tiles'
import { MarketMap } from './market-map'
import { RevenueTrend } from './revenue-trend'
import { RiskList } from './risk-list'

export interface DashboardProps {
  dataset: Dataset
  scope: Scope
  period: Period
  mapMetric: MapMetric
  locale: SupportedLocale
  actions: DrillActions
  onMapMetricChange: (metric: MapMetric) => void
}

/** Everything in the main column of the console, for the scope and period in view. */
export function Dashboard({
  dataset,
  scope,
  period,
  mapMetric,
  locale,
  actions,
  onMapMetricChange,
}: DashboardProps) {
  return (
    <div className="flex flex-col gap-5">
      <PageHeading dataset={dataset} scope={scope} period={period} locale={locale} />
      <KpiTiles dataset={dataset} scope={scope} period={period} locale={locale} actions={actions} />
      <div className="grid items-start gap-5 xl:grid-cols-3">
        <MarketMap
          dataset={dataset}
          scope={scope}
          period={period}
          metric={mapMetric}
          locale={locale}
          actions={actions}
          onMetricChange={onMapMetricChange}
        />
        <RiskList entries={attentionInScope(dataset, scope, period)} locale={locale} actions={actions} />
      </div>
      <RevenueTrend dataset={dataset} scope={scope} period={period} locale={locale} actions={actions} />
      <BreakdownTable dataset={dataset} scope={scope} period={period} locale={locale} actions={actions} />
    </div>
  )
}

interface PageHeadingProps {
  dataset: Dataset
  scope: Scope
  period: Period
  locale: SupportedLocale
}

/** The scope's name as the page's h1, with a line on what it contains, and the data's date. */
function PageHeading({ dataset, scope, period, locale }: PageHeadingProps) {
  const refreshed = new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeZone: 'UTC' }).format(
    new Date(dataset.meta.generatedAt),
  )

  return (
    <section
      aria-labelledby="page-title"
      className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3"
    >
      <div className="flex flex-col gap-1">
        <h1 id="page-title" className="font-display text-[28px] font-semibold tracking-tight">
          {scope.level === 'portfolio' ? 'Portfolio health' : scopeName(dataset, scope)}
        </h1>
        <p className="text-ink-muted">
          {describeScope(dataset, scope)} Showing {formatPeriod(period, locale, 'long')}
          {period === dataset.meta.latestPeriod ? ', the latest month.' : '.'}
        </p>
      </div>
      <p className="flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1 text-xs text-ink-secondary">
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
          className="text-source"
        >
          <ellipse cx="12" cy="5" rx="8" ry="3" />
          <path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5" />
          <path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3" />
        </svg>
        Source data, refreshed {refreshed}
      </p>
    </section>
  )
}

/** One sentence on what the scope covers, e.g. "5 markets in Europe." */
function describeScope(dataset: Dataset, scope: Scope): string {
  switch (scope.level) {
    case 'portfolio':
      return `${dataset.markets.length} markets, ${dataset.products.length} products, ${dataset.regions.length} regions.`
    case 'region':
      return `${marketsInScope(dataset, scope).length} markets.`
    case 'market': {
      const regionId = dataset.markets.find((market) => market.id === scope.marketId)?.regionId
      const region = dataset.regions.find((candidate) => candidate.id === regionId)?.name
      return `A market in ${region ?? 'the portfolio'}, ${dataset.products.length} products.`
    }
    case 'product':
      return `A product, as sold in ${scopeName(dataset, { level: 'market', marketId: scope.marketId })}.`
  }
}
