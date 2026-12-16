/**
 * AlertMarker: the badge on a market that matches one or more active alert rules, shown in
 * the risk list, the markets table and the map's table.
 *
 * Never colour alone: a bell icon and a word ("Alert", "2 alerts") are always there, and the
 * names of the matched rules are read to screen readers and shown as a tooltip on hover. The
 * tone follows the most severe rule.
 */
import { BellRing } from 'lucide-react'
import type { MarketAlert } from '#/domain/alerts'
import { cn } from '#/lib/utils'
import { Badge } from '#/ui/badge'
import { ALERT_SEVERITY_STYLES, alertCountText, alertSummary, leadingSeverity } from './alert-style'

export interface AlertMarkerProps {
  /** The rules the market matches, most severe first (`alertsByMarket`). */
  alerts: ReadonlyArray<MarketAlert>
  /** Icon only, for tight table cells. The word is still read to screen readers. */
  compact?: boolean
  className?: string
}

/** A bell badge naming the matched alert rules. Renders nothing when there are none. */
export function AlertMarker({ alerts, compact = false, className }: AlertMarkerProps) {
  const severity = leadingSeverity(alerts)
  if (severity === null) return null
  const summary = alertSummary(alerts)

  return (
    <Badge
      variant={ALERT_SEVERITY_STYLES[severity].badgeVariant}
      title={`Matches ${summary}`}
      className={cn(compact && 'px-1.5', className)}
    >
      <BellRing aria-hidden="true" className="size-3" />
      <span className={compact ? 'sr-only' : undefined}>{alertCountText(alerts.length)}</span>
      <span className="sr-only">: matches {summary}</span>
    </Badge>
  )
}
