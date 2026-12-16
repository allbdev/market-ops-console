/**
 * ViewModeToggle: switches the console between the executive and the analyst view. The mode
 * lives in the URL; this control only reports the choice.
 */
import { DashboardModeSchema } from '#/state/view-state'
import type { DashboardMode } from '#/state/view-state'
import { ToggleGroup, ToggleGroupItem } from '#/ui/toggle-group'

const MODE_LABELS: Record<DashboardMode, string> = {
  executive: 'Executive',
  analyst: 'Analyst',
}

export interface ViewModeToggleProps {
  mode: DashboardMode
  onModeChange: (mode: DashboardMode) => void
}

/** A two-option pill switch named "View mode". */
export function ViewModeToggle({ mode, onModeChange }: ViewModeToggleProps) {
  return (
    <ToggleGroup
      aria-label="View mode"
      variant="pill"
      value={mode}
      options={DashboardModeSchema.options}
      onValueChange={onModeChange}
    >
      {DashboardModeSchema.options.map((option) => (
        <ToggleGroupItem key={option} value={option}>
          {MODE_LABELS[option]}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  )
}
