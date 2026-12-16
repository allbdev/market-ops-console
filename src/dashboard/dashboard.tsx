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
import type { SupportedLocale } from '#/domain/format'
import { attentionInScope } from '#/domain/insights'
import type { Scope } from '#/domain/scope'
import type { MapMetric } from '#/state/view-state'
import { BreakdownTable } from './breakdown-table'
import type { DrillActions } from './drill'
import { KpiTiles } from './kpi-tiles'
import { MarketMap } from './market-map'
import { PageHeading } from './page-heading'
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
