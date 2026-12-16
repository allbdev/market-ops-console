/**
 * ChartCrashed: what a chart card shows when its chart throws while rendering.
 *
 * The numbers must stay reachable, so the first action opens the table alternative (which
 * renders from the same data without the charting library). The second retries the chart, for
 * the case where the crash was a one-off.
 */
import { Button } from './button'

export interface ChartCrashedProps {
  /** Switches the card to its table view. */
  onShowTable: () => void
  /** Renders the chart again. */
  onRetry: () => void
}

/** An alert in place of a crashed chart, offering the table and a retry. */
export function ChartCrashed({ onShowTable, onRetry }: ChartCrashedProps) {
  return (
    <div role="alert" className="flex flex-col items-start gap-2 rounded-lg bg-surface-subtle p-4 text-sm">
      <p className="font-semibold">This chart couldn’t be drawn.</p>
      <p className="text-ink-secondary">The numbers are still available as a table.</p>
      <div className="flex gap-2">
        <Button size="sm" onClick={onShowTable}>
          Show the table
        </Button>
        <Button size="sm" variant="outline" onClick={onRetry}>
          Try the chart again
        </Button>
      </div>
    </div>
  )
}
