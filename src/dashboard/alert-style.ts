/**
 * How an alert looks wherever the dashboard shows one: the badge tone and map ring colour per
 * severity, and the sentence that names the matched rules. Pure data and pure functions, no
 * React, shared by `AlertMarker`, the map and its legend so every marker agrees.
 */
import type { AlertSeverity } from '#/contract/alert-rule'
import type { MarketAlert } from '#/domain/alerts'

interface AlertSeverityStyle {
  /** The `Badge` variant for a marker whose most severe rule has this severity. */
  badgeVariant: 'negative' | 'caution' | 'neutral'
  /** Stroke class for the ring drawn around a market on the map. */
  ringClass: string
}

/** One entry per severity. Critical reads as off track, warning as at risk, info stays neutral. */
export const ALERT_SEVERITY_STYLES: Record<AlertSeverity, AlertSeverityStyle> = {
  critical: { badgeVariant: 'negative', ringClass: 'stroke-status-off' },
  warning: { badgeVariant: 'caution', ringClass: 'stroke-status-risk' },
  info: { badgeVariant: 'neutral', ringClass: 'stroke-ink-secondary' },
}

/**
 * The severity that decides a marker's look: the most severe matched rule. `alertsByMarket`
 * already orders a market's alerts most severe first, so it is the first one. `null` for none.
 */
export function leadingSeverity(alerts: ReadonlyArray<MarketAlert>): AlertSeverity | null {
  return alerts[0]?.rule.severity ?? null
}

/** The rules a market matches, in words: "Shrinking markets (critical), Attainment below 95% (warning)". */
export function alertSummary(alerts: ReadonlyArray<MarketAlert>): string {
  return alerts.map((alert) => `${alert.rule.name} (${alert.rule.severity})`).join(', ')
}

/** The marker's visible word: "Alert" for one rule, "2 alerts" for more. */
export function alertCountText(count: number): string {
  return count === 1 ? 'Alert' : `${count} alerts`
}
