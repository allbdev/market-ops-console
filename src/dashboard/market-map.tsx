/**
 * The map card: the choropleth of the markets coloured by the chosen metric, a metric switch,
 * and the table alternative, inside a `ChartFrame`.
 *
 * A layout component. The drawing is `MapCanvas` (with its `MapLegend`), the switch is
 * `MapMetricToggle`, and the table is `MarketMapTable`.
 */
import { lazy, Suspense } from 'react'
import type { Dataset } from '#/contract/dataset'
import type { Period } from '#/contract/period'
import type { MarketAlert } from '#/domain/alerts'
import type { SupportedLocale } from '#/domain/format'
import type { Scope } from '#/domain/scope'
import type { MapMetric } from '#/state/view-state'
import { ChartFrame } from '#/ui/chart-frame'
import { Skeleton } from '#/ui/skeleton'
import type { DrillActions } from './drill'
import { MapMetricToggle } from './map-metric-toggle'
import { MAP_SCALES } from './map-scale'
import { MarketMapTable } from './market-map-table'

// Loaded as its own chunk, so the first paint doesn't wait for the world geometry. The server
// still renders it into the HTML; the skeleton only shows on a client-side visit that gets here
// before the chunk has loaded.
const MapCanvas = lazy(() => import('./map-canvas').then((module) => ({ default: module.MapCanvas })))

export interface MarketMapProps {
  dataset: Dataset
  scope: Scope
  period: Period
  metric: MapMetric
  /** The alert rules each market matches, keyed by market id (`alertsByMarket`). */
  alerts: ReadonlyMap<string, ReadonlyArray<MarketAlert>>
  locale: SupportedLocale
  actions: DrillActions
  onMetricChange: (metric: MapMetric) => void
}

/** The map card: title, metric switch, map with inset, legend, and the table alternative. */
export function MarketMap({
  dataset,
  scope,
  period,
  metric,
  alerts,
  locale,
  actions,
  onMetricChange,
}: MarketMapProps) {
  return (
    <ChartFrame
      title={`Markets by ${MAP_SCALES[metric].title.toLowerCase()}`}
      className="xl:col-span-2"
      actions={<MapMetricToggle metric={metric} onMetricChange={onMetricChange} />}
      table={
        <MarketMapTable dataset={dataset} period={period} alerts={alerts} locale={locale} actions={actions} />
      }
      footnote="Click a country or press Enter on it to drill in. Tab moves between markets."
    >
      <Suspense fallback={<Skeleton label="Loading the map" className="h-72" />}>
        <MapCanvas
          dataset={dataset}
          scope={scope}
          period={period}
          metric={metric}
          alerts={alerts}
          locale={locale}
          actions={actions}
        />
      </Suspense>
    </ChartFrame>
  )
}
