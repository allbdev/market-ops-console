/**
 * MapCanvas: the drawn choropleth, a world map plus a zoomed Europe inset, with the legend
 * under it.
 *
 * Shapes are pre-projected SVG paths (`map-geometry.json`, built by
 * `scripts/build-map-geometry.mjs`), so no geography library ships to the browser. Each market
 * is an SVG link: it takes focus with Tab, says its name, value and status to screen readers,
 * and drills in on click or Enter. Europe's markets are reachable once, through the inset; on
 * the world map they are drawn for context only. Flagged markets also carry a status shape, so
 * colour is never the only signal, and markets that match an active alert rule get a ring around
 * that point (its colour follows the most severe rule) and the rule names in their link label.
 */
import type { Dataset } from '#/contract/dataset'
import type { Period } from '#/contract/period'
import type { MarketAlert } from '#/domain/alerts'
import { formatPercent } from '#/domain/format'
import type { SupportedLocale } from '#/domain/format'
import { marketsInScope } from '#/domain/insights'
import type { Scope } from '#/domain/scope'
import type { MapMetric } from '#/state/view-state'
import { STATUS_STYLES } from '#/ui/status-shape'
import { ALERT_SEVERITY_STYLES, leadingSeverity } from './alert-style'
import { handleDrillClick } from './drill'
import type { DrillActions } from './drill'
import mapGeometry from './map-geometry.json'
import { MapLegend } from './map-legend'
import { fillFor, MAP_SCALES, mapValues } from './map-scale'

interface MapView {
  width: number
  height: number
  land: string
  markets: Record<string, { d: string; marker: Array<number> } | undefined>
}

type MapScale = (typeof MAP_SCALES)[MapMetric]

const WORLD: MapView = mapGeometry.world
const EUROPE: MapView = mapGeometry.europe
const EUROPE_REGION_ID = 'eu'
/** Where the Europe inset sits on the world map, drawn as a dashed frame (world coordinates). */
const EUROPE_FRAME = { x: 298, y: 32, width: 56, height: 52 }

export interface MapCanvasProps {
  dataset: Dataset
  scope: Scope
  period: Period
  metric: MapMetric
  /** The alert rules each market matches, keyed by market id (`alertsByMarket`). */
  alerts: ReadonlyMap<string, ReadonlyArray<MarketAlert>>
  locale: SupportedLocale
  actions: DrillActions
}

/** The world map and Europe inset, coloured by `metric`, with markets in `scope` outlined. */
export function MapCanvas({ dataset, scope, period, metric, alerts, locale, actions }: MapCanvasProps) {
  const scale = MAP_SCALES[metric]
  const values = mapValues(dataset, metric, period)
  const inScope = new Set(marketsInScope(dataset, scope).map((market) => market.id))
  const highlightScope = scope.level !== 'portfolio'

  const labelFor = (marketId: string) => {
    const market = dataset.markets.find((candidate) => candidate.id === marketId)
    if (!market) return marketId
    const value = formatPercent(values.get(marketId) ?? null, { locale, signed: metric === 'growth' })
    const status = STATUS_STYLES[market.kpis.status].label.toLowerCase()
    const matched = alerts.get(marketId) ?? []
    const alertText =
      matched.length > 0 ? `, alert: ${matched.map((alert) => alert.rule.name).join(', ')}` : ''
    return `${market.name}, ${scale.title.toLowerCase()} ${value}, ${status}${alertText}. Drill in.`
  }

  const renderMarketLinks = (view: MapView, marketIds: Array<string>, markerScale: number) => (
    <>
      {marketIds.map((marketId) => {
        const shape = view.markets[marketId]
        if (!shape) return null
        const isHighlighted = highlightScope && inScope.has(marketId)
        return (
          <a
            key={marketId}
            href={actions.hrefForScope({ level: 'market', marketId })}
            onClick={(event) => handleDrillClick(event, () => actions.drillTo({ level: 'market', marketId }))}
            aria-label={labelFor(marketId)}
            // The darker border alone was too thin to see once the map is scaled down, and
            // neighbouring countries drew over it; the app's focus outline around the country
            // is what makes keyboard focus visible here.
            className="group"
          >
            <path
              d={shape.d}
              className={`${fillFor(values.get(marketId) ?? null, scale)} transition-[fill,stroke] duration-300 motion-reduce:transition-none group-hover:stroke-ink group-focus-visible:stroke-ink ${
                isHighlighted ? 'stroke-ink' : 'stroke-white'
              }`}
              strokeWidth={isHighlighted ? 1.6 : 0.6}
            />
          </a>
        )
      })}
      {renderAlertRings(view, marketIds, alerts, markerScale)}
      {renderStatusMarkers(dataset, view, marketIds, markerScale)}
    </>
  )

  const allIds = dataset.markets.map((market) => market.id)
  const europeIds = dataset.markets
    .filter((market) => market.regionId === EUROPE_REGION_ID)
    .map((market) => market.id)
  const outsideEurope = allIds.filter((id) => !europeIds.includes(id))

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-stretch gap-3">
        <svg
          viewBox={`0 0 ${WORLD.width} ${WORLD.height}`}
          role="group"
          aria-label={`World map of ${allIds.length} markets coloured by ${scale.title.toLowerCase()}`}
          className="min-w-0 flex-[3_1_360px] [&_a:focus-visible_path]:[stroke-width:2] [&_a:hover_path]:[stroke-width:1.6]"
        >
          <path d={WORLD.land} className="fill-line stroke-white" strokeWidth={0.5} aria-hidden="true" />
          {/* Europe's markets are drawn here too, but are reached by keyboard through the inset. */}
          <g aria-hidden="true">{renderStaticMarkets(WORLD, europeIds, values, scale)}</g>
          {renderMarketLinks(WORLD, outsideEurope, 1)}
          <rect
            {...EUROPE_FRAME}
            fill="none"
            className="stroke-ink-muted"
            strokeWidth={0.8}
            strokeDasharray="3 2"
            aria-hidden="true"
          />
        </svg>
        <div className="flex min-w-[150px] flex-[1_1_150px] flex-col gap-1.5">
          <div className="text-xs font-semibold text-ink-muted">Europe, zoomed in</div>
          <svg
            viewBox={`0 0 ${EUROPE.width} ${EUROPE.height}`}
            role="group"
            aria-label="Europe markets"
            className="w-full rounded-lg border border-line bg-surface-subtle [&_a:focus-visible_path]:[stroke-width:2] [&_a:hover_path]:[stroke-width:1.6]"
          >
            <path d={EUROPE.land} className="fill-line stroke-white" strokeWidth={0.8} aria-hidden="true" />
            {renderMarketLinks(EUROPE, europeIds, 1.5)}
          </svg>
        </div>
      </div>
      <MapLegend metric={metric} showAlerts={alerts.size > 0} />
    </div>
  )
}

/**
 * A ring around each market that matches an alert rule, on a white halo so it shows on every
 * fill. Drawn under the status shape. Decorative: the link label names the rules.
 */
function renderAlertRings(
  view: MapView,
  marketIds: Array<string>,
  alerts: ReadonlyMap<string, ReadonlyArray<MarketAlert>>,
  markerScale: number,
) {
  return marketIds.map((marketId) => {
    const severity = leadingSeverity(alerts.get(marketId) ?? [])
    const [x, y] = view.markets[marketId]?.marker ?? []
    if (severity === null || x === undefined || y === undefined) return null
    return (
      <g
        key={`alert-${marketId}`}
        transform={`translate(${x} ${y}) scale(${markerScale})`}
        aria-hidden="true"
        className="pointer-events-none"
        data-alert-ring={marketId}
      >
        <circle r={8} fill="none" className="stroke-white" strokeWidth={3.2} />
        <circle r={8} fill="none" className={ALERT_SEVERITY_STYLES[severity].ringClass} strokeWidth={1.6} />
      </g>
    )
  })
}

/** A status shape on each flagged market, so colour is never the only signal. Decorative. */
function renderStatusMarkers(dataset: Dataset, view: MapView, marketIds: Array<string>, markerScale: number) {
  return marketIds.map((marketId) => {
    const market = dataset.markets.find((candidate) => candidate.id === marketId)
    const [x, y] = view.markets[marketId]?.marker ?? []
    if (!market || market.kpis.status === 'on_track' || x === undefined || y === undefined) return null
    return (
      <g
        key={`marker-${marketId}`}
        transform={`translate(${x} ${y}) scale(${markerScale})`}
        aria-hidden="true"
        className="pointer-events-none"
      >
        <path
          d={STATUS_STYLES[market.kpis.status].shapePath}
          className={`${STATUS_STYLES[market.kpis.status].fillClass} stroke-white`}
          strokeWidth={1.2}
        />
      </g>
    )
  })
}

/** Europe's markets on the world map: coloured for context, but not focusable there. */
function renderStaticMarkets(
  view: MapView,
  marketIds: Array<string>,
  values: Map<string, number | null>,
  scale: MapScale,
) {
  return marketIds.map((marketId) => {
    const shape = view.markets[marketId]
    if (!shape) return null
    return (
      <path
        key={marketId}
        d={shape.d}
        className={`${fillFor(values.get(marketId) ?? null, scale)} stroke-white`}
        strokeWidth={0.4}
      />
    )
  })
}
