/**
 * HeatmapLegend: the growth colour bands, the "no prior-year figure" grey, and the outline
 * that marks the market and month in view. The map's legend isn't reused because it also
 * explains status shapes and countries outside the dataset, which the heat map doesn't draw.
 */
import { HEATMAP_SCALE } from './heatmap-grid'

/** The heat map's legend. */
export function HeatmapLegend() {
  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-ink-secondary">
      <div className="flex items-center gap-2">
        <span className="font-semibold">{HEATMAP_SCALE.title}</span>
        <ol className="flex" aria-label={`${HEATMAP_SCALE.title} colour bands`}>
          {HEATMAP_SCALE.labels.map((label, index) => (
            <li key={label} className="flex w-11 flex-col items-center gap-0.5">
              <span
                className={`block h-2.5 w-11 ${HEATMAP_SCALE.swatchClasses[index] ?? ''}`}
                aria-hidden="true"
              />
              <span className="text-[11px] text-ink-muted tabular">{label}</span>
            </li>
          ))}
        </ol>
      </div>
      <span className="flex items-center gap-1.5">
        <span className="block h-2.5 w-3 bg-surface-subtle ring-1 ring-line" aria-hidden="true" />
        No figure a year earlier
      </span>
      <span className="flex items-center gap-1.5">
        <span className="block h-2.5 w-3 ring-2 ring-ink ring-inset" aria-hidden="true" />
        Market and month in view
      </span>
    </div>
  )
}
