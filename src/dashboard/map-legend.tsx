/**
 * MapLegend: the colour bands of the chosen metric, the status shapes drawn on flagged
 * markets, the ring drawn on markets that match an alert rule (when any do), the "not in
 * dataset" fill, and, for share, a note that it doesn't move with the period.
 */
import type { MapMetric } from '#/state/view-state'
import { StatusShape } from '#/ui/status-shape'
import { MAP_SCALES } from './map-scale'

export interface MapLegendProps {
  metric: MapMetric
  /** Adds the alert ring to the legend; only when some market on the map has one. */
  showAlerts?: boolean
}

/** The map's legend for `metric`. */
export function MapLegend({ metric, showAlerts = false }: MapLegendProps) {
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
      {showAlerts ? (
        <span className="flex items-center gap-1.5">
          <svg width={14} height={14} viewBox="-7 -7 14 14" aria-hidden="true" className="shrink-0">
            <circle r={5.5} fill="none" className="stroke-status-off" strokeWidth={1.6} />
          </svg>
          Alert rule matched
        </span>
      ) : null}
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
