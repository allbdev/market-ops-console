/**
 * Alert matching: which markets an alert rule catches in a period, and every rule each market
 * matches. Pure functions over the dataset and the rules, no React and no I/O.
 *
 * The dashboard uses `alertsByMarket` to put markers on the map, the risk list and the markets
 * table; the alert form uses `ruleMatches` to preview a rule before it is saved. Both read the
 * same KPIs as the rest of the dashboard (`marketKpis`), so a marker never disagrees with a
 * number shown next to it.
 */
import { ALERT_METRIC_LABELS } from '#/contract/alert-rule'
import type { AlertMetric, AlertRule, AlertSeverity } from '#/contract/alert-rule'
import type { Dataset, Market } from '#/contract/dataset'
import type { Period } from '#/contract/period'
import { marketKpis } from './kpis'
import type { ScopeKpis } from './kpis'

/** A market caught by a rule, with the value that tripped it (in percent). */
export interface RuleMatch {
  market: Market
  value: number
}

/** A rule a market matches, with the market's value. */
export interface MarketAlert {
  rule: AlertRule
  value: number
}

const SEVERITY_ORDER: Record<AlertSeverity, number> = { critical: 0, warning: 1, info: 2 }

/**
 * The markets a rule catches in `period`, ignoring whether the rule is enabled (so the form
 * can preview a rule before it is switched on). "Below" and "above" are strict: a market
 * exactly at the threshold doesn't match. Markets without a value (no forecast or no prior
 * year) never match. Ordered from the furthest past the threshold.
 */
export function ruleMatches(
  dataset: Dataset,
  rule: Pick<AlertRule, 'metric' | 'operator' | 'threshold' | 'scope'>,
  period: Period,
): Array<RuleMatch> {
  const matches: Array<RuleMatch> = []
  for (const entry of marketKpis(dataset, period)) {
    if (!inRuleScope(entry.market, rule.scope)) continue
    const value = metricValue(entry, rule.metric)
    if (value === null) continue
    const tripped = rule.operator === 'below' ? value < rule.threshold : value > rule.threshold
    if (tripped) matches.push({ market: entry.market, value })
  }
  return matches.sort((a, b) => (rule.operator === 'below' ? a.value - b.value : b.value - a.value))
}

/** Every enabled rule each market matches in `period`, most severe first. Markets with none are left out. */
export function alertsByMarket(
  dataset: Dataset,
  rules: ReadonlyArray<AlertRule>,
  period: Period,
): Map<string, Array<MarketAlert>> {
  const byMarket = new Map<string, Array<MarketAlert>>()
  for (const rule of rules) {
    if (!rule.enabled) continue
    for (const match of ruleMatches(dataset, rule, period)) {
      const alerts = byMarket.get(match.market.id) ?? []
      alerts.push({ rule, value: match.value })
      byMarket.set(match.market.id, alerts)
    }
  }
  for (const alerts of byMarket.values()) {
    alerts.sort((a, b) => SEVERITY_ORDER[a.rule.severity] - SEVERITY_ORDER[b.rule.severity])
  }
  return byMarket
}

/** A one-line summary of a rule, e.g. "Forecast attainment below 95%, all markets". */
export function describeRule(
  dataset: Dataset,
  rule: Pick<AlertRule, 'metric' | 'operator' | 'threshold' | 'scope'>,
): string {
  return `${ALERT_METRIC_LABELS[rule.metric]} ${rule.operator} ${rule.threshold}%, ${describeScope(dataset, rule.scope)}`
}

function describeScope(dataset: Dataset, scope: AlertRule['scope']): string {
  switch (scope.kind) {
    case 'all':
      return 'all markets'
    case 'region':
      return dataset.regions.find((region) => region.id === scope.regionId)?.name ?? 'an unknown region'
    case 'markets': {
      const names = scope.marketIds.map(
        (id) => dataset.markets.find((market) => market.id === id)?.name ?? id,
      )
      return new Intl.ListFormat('en', { type: 'conjunction' }).format(names)
    }
  }
}

function inRuleScope(market: Market, scope: AlertRule['scope']): boolean {
  switch (scope.kind) {
    case 'all':
      return true
    case 'region':
      return market.regionId === scope.regionId
    case 'markets':
      return scope.marketIds.includes(market.id)
  }
}

/**
 * A market's value for a metric. Share is the dataset's latest figure (it has no history), the
 * same number the map and the markets table show.
 */
function metricValue(entry: ScopeKpis & { market: Market }, metric: AlertMetric): number | null {
  switch (metric) {
    case 'attainment':
      return entry.attainmentPct
    case 'growth':
      return entry.growthPct
    case 'share':
      return entry.market.kpis.sharePct
  }
}
