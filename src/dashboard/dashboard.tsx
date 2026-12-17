/**
 * The dashboard body for one scope and period: heading, headline tiles, the map beside the
 * "needs attention" list, the revenue trend, and the breakdown one level down. The analyst
 * view adds the radar comparison, the growth heat map and the full markets table; the
 * executive view leaves them out so it stays a short read.
 *
 * A layout component only: every number comes from `domain/`, and navigation goes through the
 * `DrillActions` the page passes in. Each section is its own component, and each chart sits in
 * a `ChartFrame` with its own error boundary, so one failure doesn't blank the page.
 */
import type { Dataset } from '#/contract/dataset'
import type { Period } from '#/contract/period'
import type { MarketAlert } from '#/domain/alerts'
import type { SupportedLocale } from '#/domain/format'
import { attentionInScope } from '#/domain/insights'
import type { Scope } from '#/domain/scope'
import type { DashboardMode, MapMetric } from '#/state/view-state'
import { BreakdownTable } from './breakdown-table'
import { GrowthHeatmap } from './growth-heatmap'
import type { DrillActions } from './drill'
import { KpiTiles } from './kpi-tiles'
import { MarketMap } from './market-map'
import { MarketsTable } from './markets-table'
import { PanelBoundary } from './panel-boundary'
import { PageHeading } from './page-heading'
import { RadarCompare } from './radar-compare'
import { RevenueTrend } from './revenue-trend'
import { RiskList } from './risk-list'

export interface DashboardProps {
  dataset: Dataset
  scope: Scope
  period: Period
  mode: DashboardMode
  /** The enabled alert rules each market matches in `period` (`alertsByMarket`). */
  alerts: ReadonlyMap<string, ReadonlyArray<MarketAlert>>
  mapMetric: MapMetric
  /** Markets on the radar (analyst view), already resolved against the dataset. */
  comparedIds: ReadonlyArray<string>
  locale: SupportedLocale
  actions: DrillActions
  onMapMetricChange: (metric: MapMetric) => void
  onCompareChange: (ids: Array<string>) => void
  /** A month replay is running (see useReplay). */
  replaying?: boolean
}

/** Everything in the main column of the console, for the scope and period in view. */
export function Dashboard({
  dataset,
  scope,
  period,
  mode,
  alerts,
  mapMetric,
  comparedIds,
  locale,
  actions,
  onMapMetricChange,
  onCompareChange,
  replaying = false,
}: DashboardProps) {
  return (
    <div className="flex flex-col gap-5">
      <PageHeading dataset={dataset} scope={scope} period={period} locale={locale} replaying={replaying} />
      <PanelBoundary name="headline figures">
        <KpiTiles dataset={dataset} scope={scope} period={period} locale={locale} actions={actions} />
      </PanelBoundary>
      <div className="grid items-start gap-5 xl:grid-cols-3">
        <MarketMap
          dataset={dataset}
          scope={scope}
          period={period}
          metric={mapMetric}
          alerts={alerts}
          locale={locale}
          actions={actions}
          onMetricChange={onMapMetricChange}
        />
        <PanelBoundary name="risk list">
          <RiskList
            entries={attentionInScope(dataset, scope, period)}
            alerts={alerts}
            locale={locale}
            actions={actions}
          />
        </PanelBoundary>
      </div>
      <RevenueTrend dataset={dataset} scope={scope} period={period} locale={locale} actions={actions} />
      <PanelBoundary name="breakdown table">
        <BreakdownTable dataset={dataset} scope={scope} period={period} locale={locale} actions={actions} />
      </PanelBoundary>
      {mode === 'analyst' ? (
        <>
          <RadarCompare
            dataset={dataset}
            period={period}
            comparedIds={comparedIds}
            locale={locale}
            onCompareChange={onCompareChange}
          />
          <PanelBoundary name="growth heat map">
            <GrowthHeatmap
              dataset={dataset}
              scope={scope}
              period={period}
              locale={locale}
              actions={actions}
            />
          </PanelBoundary>
          <PanelBoundary name="markets table">
            <MarketsTable
              dataset={dataset}
              scope={scope}
              period={period}
              alerts={alerts}
              locale={locale}
              actions={actions}
            />
          </PanelBoundary>
        </>
      ) : null}
    </div>
  )
}
