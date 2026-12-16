/**
 * AlertsLink: the top bar's way to the alert rules page, with a count of the markets that
 * match a rule in the month on screen. The current view (period, drill, mode) travels in the
 * link, so "Back to dashboard" returns to the same place.
 */
import { Link } from '@tanstack/react-router'
import { Bell } from 'lucide-react'
import { Badge } from '#/ui/badge'

export interface AlertsLinkProps {
  /** How many markets match at least one enabled rule in the selected period. */
  flaggedMarketCount: number
}

/**
 * "Alerts" with a bell and the number of flagged markets. The accessible name is built from the
 * visible text plus a screen-reader-only ending ("Alerts 4 markets flagged"), so it always
 * contains what is on screen: voice-control users can say "click Alerts 4".
 */
export function AlertsLink({ flaggedMarketCount }: AlertsLinkProps) {
  return (
    <Link
      to="/alerts"
      search={(previous) => previous}
      className="flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-[13px] font-medium text-ink-secondary outline-none hover:bg-surface-subtle hover:text-ink focus-visible:ring-[3px] focus-visible:ring-ring/50"
    >
      <Bell aria-hidden="true" className="size-4" />
      Alerts <Badge variant={flaggedMarketCount > 0 ? 'caution' : 'quiet'}>{flaggedMarketCount}</Badge>{' '}
      <span className="sr-only">{flaggedMarketCount === 1 ? 'market flagged' : 'markets flagged'}</span>
    </Link>
  )
}
