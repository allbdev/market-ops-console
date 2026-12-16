/**
 * MapMetricToggle: chooses what colours the map (attainment, growth or share). The choice
 * lives in the URL; this control only reports it.
 */
import { MapMetricSchema } from '#/state/view-state'
import type { MapMetric } from '#/state/view-state'
import { ToggleGroup, ToggleGroupItem } from '#/ui/toggle-group'

const METRIC_LABELS: Record<MapMetric, string> = {
  attainment: 'Attainment',
  growth: 'Growth',
  share: 'Share',
}

export interface MapMetricToggleProps {
  metric: MapMetric
  onMetricChange: (metric: MapMetric) => void
}

/** A segmented switch named "Colour map by". */
export function MapMetricToggle({ metric, onMetricChange }: MapMetricToggleProps) {
  return (
    <ToggleGroup
      aria-label="Colour map by"
      variant="segmented"
      value={metric}
      options={MapMetricSchema.options}
      onValueChange={onMetricChange}
    >
      {MapMetricSchema.options.map((option) => (
        <ToggleGroupItem key={option} value={option}>
          {METRIC_LABELS[option]}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  )
}
