/**
 * Scope-aware insights for the dashboard: which markets a scope covers, which of them need
 * attention, the strongest grower one level down, and the anomalies to mark on the trend
 * chart. Pure functions over the dataset, no React and no I/O.
 */
import type { Anomaly, Dataset, Market } from '#/contract/dataset'
import type { Period } from '#/contract/period'
import { breakdown, marketKpis, marketsNeedingAttention } from './kpis'
import type { MarketNeedingAttention, ScopeKpis } from './kpis'
import type { Scope } from './scope'

/** The markets a scope covers: all of them, a region's, or the one market of a market or product. */
export function marketsInScope(dataset: Dataset, scope: Scope): Array<Market> {
  switch (scope.level) {
    case 'portfolio':
      return dataset.markets
    case 'region':
      return dataset.markets.filter((market) => market.regionId === scope.regionId)
    case 'market':
    case 'product':
      return dataset.markets.filter((market) => market.id === scope.marketId)
  }
}

/** `marketsNeedingAttention`, limited to the markets in the scope. Same order: worst first. */
export function attentionInScope(
  dataset: Dataset,
  scope: Scope,
  period: Period,
): Array<MarketNeedingAttention> {
  const inScope = new Set(marketsInScope(dataset, scope).map((market) => market.id))
  return marketsNeedingAttention(dataset, period).filter((entry) => inScope.has(entry.market.id))
}

/**
 * The scope's fastest grower year on year: the strongest market of the portfolio or of a
 * region, the strongest product of a market. `null` for a product (nothing below it) or when
 * no candidate has a prior-year base to grow from.
 *
 * At the portfolio level markets are compared, not regions: "China" tells an executive more
 * than "APAC".
 */
export function strongestGrower(dataset: Dataset, scope: Scope, period: Period): ScopeKpis | null {
  const candidates =
    scope.level === 'portfolio' ? marketKpis(dataset, period) : breakdown(dataset, scope, period)

  let best: ScopeKpis | null = null
  for (const candidate of candidates) {
    if (candidate.growthPct === null) continue
    if (best?.growthPct == null || candidate.growthPct > best.growthPct) best = candidate
  }
  return best
}

/** An anomaly the dataset reports, with the market it happened in. */
export interface ScopedAnomaly {
  market: Market
  anomaly: Anomaly
}

/** Every reported anomaly for markets in the scope, oldest first, for the trend chart's markers. */
export function anomaliesInScope(dataset: Dataset, scope: Scope): Array<ScopedAnomaly> {
  return marketsInScope(dataset, scope)
    .flatMap((market) => market.kpis.anomalies.map((anomaly) => ({ market, anomaly })))
    .sort((a, b) => a.anomaly.period.localeCompare(b.anomaly.period))
}
