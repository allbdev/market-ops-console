/**
 * The choropleth: the 13 markets coloured by the chosen metric, on a world map with a zoomed
 * Europe inset, plus a metric switch, a legend and a table alternative.
 *
 * Shapes are pre-projected SVG paths (`map-geometry.json`, built by
 * `scripts/build-map-geometry.mjs`), so no geography library ships to the browser. Each market
 * is an SVG link: it takes focus with Tab, says its name, value and status to screen readers,
 * and drills in on click or Enter. Flagged markets also carry a status shape, so colour is
 * never the only signal.
 */
import type { Dataset } from '#/contract/dataset'
import type { Period } from '#/contract/period'
import { formatPercent } from '#/domain/format'
import type { SupportedLocale } from '#/domain/format'
import { marketsInScope } from '#/domain/insights'
import { marketKpis } from '#/domain/kpis'
import type { Scope } from '#/domain/scope'
import { MapMetricSchema } from '#/state/view-state'
import type { MapMetric } from '#/state/view-state'
import { ChartFrame } from '#/ui/chart-frame'
import { STATUS_STYLES, StatusBadge, StatusShape } from '#/ui/status-badge'
import { DrillLink, handleDrillClick } from './drill'
import type { DrillActions } from './drill'
import mapGeometry from './map-geometry.json'
import { fillFor, MAP_SCALES, mapValues } from './map-scale'

interface MapView {
  width: number
  height: number
  land: string
  markets: Record<string, { d: string; marker: Array<number> } | undefined>
}

const WORLD: MapView = mapGeometry.world
const EUROPE: MapView = mapGeometry.europe
const EUROPE_REGION_ID = 'eu'
/** Where the Europe inset sits on the world map, drawn as a dashed frame (world coordinates). */
const EUROPE_FRAME = { x: 298, y: 32, width: 56, height: 52 }

const METRIC_LABELS: Record<MapMetric, string> = {
  attainment: 'Attainment',
  growth: 'Growth',
  share: 'Share',
}

export interface MarketMapProps {
  dataset: Dataset
  scope: Scope
  period: Period
  metric: MapMetric
  locale: SupportedLocale
  actions: DrillActions
  onMetricChange: (metric: MapMetric) => void
}

/** The map card: title, metric switch, map with inset, legend, and the table alternative. */
export function MarketMap(props: MarketMapProps) {
  const { metric, onMetricChange } = props
  const scale = MAP_SCALES[metric]

  return (
    <ChartFrame
      title={`Markets by ${scale.title.toLowerCase()}`}
      className="xl:col-span-2"
      actions={
        <div
          role="group"
          aria-label="Colour map by"
          className="flex overflow-hidden rounded-lg border border-line-strong text-xs"
        >
          {MapMetricSchema.options.map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={option === metric}
              onClick={() => onMetricChange(option)}
              className="border-l border-line-strong px-2.5 py-1.5 first:border-l-0 aria-pressed:bg-ink aria-pressed:text-white"
            >
              {METRIC_LABELS[option]}
            </button>
          ))}
        </div>
      }
      table={<MarketMapTable {...props} />}
      footnote="Click a country or press Enter on it to drill in. Tab moves between markets."
    >
      <MapCanvas {...props} />
    </ChartFrame>
  )
}

function MapCanvas({ dataset, scope, period, metric, locale, actions }: MarketMapProps) {
  const scale = MAP_SCALES[metric]
  const values = mapValues(dataset, metric, period)
  const inScope = new Set(marketsInScope(dataset, scope).map((market) => market.id))
  const highlightScope = scope.level !== 'portfolio'

  const labelFor = (marketId: string) => {
    const market = dataset.markets.find((candidate) => candidate.id === marketId)
    if (!market) return marketId
    const value = formatPercent(values.get(marketId) ?? null, { locale, signed: metric === 'growth' })
    return `${market.name}, ${scale.title.toLowerCase()} ${value}, ${STATUS_STYLES[market.kpis.status].label.toLowerCase()}. Drill in.`
  }

  const renderMarkets = (view: MapView, marketIds: Array<string>, markerScale: number) => (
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
            className="group outline-none"
          >
            <path
              d={shape.d}
              className={`${fillFor(values.get(marketId) ?? null, scale)} transition-[stroke] group-hover:stroke-ink group-focus-visible:stroke-ink ${
                isHighlighted ? 'stroke-ink' : 'stroke-white'
              }`}
              strokeWidth={isHighlighted ? 1.6 : 0.6}
            />
          </a>
        )
      })}
      {marketIds.map((marketId) => {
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
      })}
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
          <g aria-hidden="true">{renderMarketsStatic(WORLD, europeIds, values, scale)}</g>
          {renderMarkets(WORLD, outsideEurope, 1)}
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
            {renderMarkets(EUROPE, europeIds, 1.5)}
          </svg>
        </div>
      </div>
      <MapLegend metric={metric} />
    </div>
  )
}

/** Europe's markets on the world map: coloured for context, but not focusable there. */
function renderMarketsStatic(
  view: MapView,
  marketIds: Array<string>,
  values: Map<string, number | null>,
  scale: (typeof MAP_SCALES)[MapMetric],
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

function MapLegend({ metric }: { metric: MapMetric }) {
  const scale = MAP_SCALES[metric]
  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-ink-secondary">
      <div className="flex items-center gap-2">
        <span className="font-semibold">{scale.title}</span>
        <ol className="flex" aria-label={`${scale.title} colour bands`}>
          {scale.labels.map((label, index) => (
            <li key={label} className="flex w-11 flex-col items-center gap-0.5">
              <span className={`block h-2.5 w-11 ${scale.swatchClasses[index] ?? ''}`} aria-hidden="true" />
              <span className="text-[11px] text-ink-muted tabular">{label}</span>
            </li>
          ))}
        </ol>
      </div>
      <span className="flex items-center gap-1.5">
        <StatusShape status="at_risk" size={12} />
        At risk
      </span>
      <span className="flex items-center gap-1.5">
        <StatusShape status="off_track" size={12} />
        Off track
      </span>
      <span className="flex items-center gap-1.5">
        <span className="block h-2.5 w-3 bg-line" aria-hidden="true" />
        Not in dataset
      </span>
      {metric === 'share' ? (
        <span>Market share is the latest figure; it doesn’t change with the period.</span>
      ) : null}
    </div>
  )
}

/** The map's data as a table: every market with all three metrics and its status. */
function MarketMapTable({ dataset, period, locale, actions }: MarketMapProps) {
  const rows = marketKpis(dataset, period)
  const regionName = (regionId: string) =>
    dataset.regions.find((region) => region.id === regionId)?.name ?? regionId
  const cell = 'px-3 py-2 text-right tabular'

  return (
    <table className="w-full text-sm">
      <caption className="sr-only">
        Every market with forecast attainment, growth, market share and status.
      </caption>
      <thead className="bg-surface-subtle text-xs text-ink-muted">
        <tr>
          <th scope="col" className="px-3 py-2 text-left font-semibold">
            Market
          </th>
          <th scope="col" className="px-3 py-2 text-left font-semibold">
            Region
          </th>
          <th scope="col" className="px-3 py-2 text-right font-semibold">
            Attainment
          </th>
          <th scope="col" className="px-3 py-2 text-right font-semibold">
            Growth YoY
          </th>
          <th scope="col" className="px-3 py-2 text-right font-semibold">
            Market share
          </th>
          <th scope="col" className="px-3 py-2 text-left font-semibold">
            Status
          </th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.market.id} className="border-t border-line">
            <th scope="row" className="px-3 py-2 text-left font-medium">
              <DrillLink
                scope={{ level: 'market', marketId: row.market.id }}
                actions={actions}
                className="text-action hover:text-action-hover hover:underline"
              >
                {row.market.name}
              </DrillLink>
            </th>
            <td className="px-3 py-2">{regionName(row.market.regionId)}</td>
            <td className={cell}>{formatPercent(row.attainmentPct, { locale })}</td>
            <td className={cell}>{formatPercent(row.growthPct, { locale, signed: true })}</td>
            <td className={cell}>{formatPercent(row.market.kpis.sharePct, { locale })}</td>
            <td className="px-3 py-2">
              <StatusBadge status={row.market.kpis.status} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
