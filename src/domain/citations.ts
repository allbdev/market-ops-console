/**
 * Citation resolution: turns the ids in an assistant citation into a place in the data.
 *
 * Pure functions, no React and no I/O. A resolved citation knows the scope to drill into, the
 * period to select and the real numbers for it, which is what the citation chip and the source
 * data card show next to the AI's text. A citation that points at nothing real comes back
 * `unresolved` with a reason, so the UI can say so instead of linking to an empty view.
 */
import type { Citation } from '#/contract/chat'
import type { Dataset } from '#/contract/dataset'
import type { Period } from '#/contract/period'
import { scopeKpis } from './kpis'
import type { ScopeKpis } from './kpis'
import { scopeName } from './scope'
import type { Scope } from './scope'

export type ResolvedCitation =
  | {
      status: 'resolved'
      citation: Citation
      /** The assistant's label, or one built from the data when it gave none. */
      label: string
      scope: Scope
      period: Period
      /** False when the citation named no period and the latest one was used. */
      periodGiven: boolean
      /** The source numbers for this scope and period, straight from the dataset. */
      kpis: ScopeKpis
    }
  | {
      status: 'unresolved'
      citation: Citation
      label: string
      reason: string
    }

/** Works out which scope a citation points at, or why it points at nothing. */
function citationScope(dataset: Dataset, citation: Citation): Scope | { error: string } {
  const { marketId, regionId, productId } = citation

  if (marketId !== undefined) {
    const market = dataset.markets.find((candidate) => candidate.id === marketId)
    if (!market) return { error: `Unknown market "${marketId}"` }
    if (regionId !== undefined && market.regionId !== regionId) {
      return { error: `${market.name} is not in region "${regionId}"` }
    }
    if (productId === undefined) return { level: 'market', marketId }
    if (!dataset.products.some((product) => product.id === productId)) {
      return { error: `Unknown product "${productId}"` }
    }
    return { level: 'product', marketId, productId }
  }

  // The drill path only reaches a product through a market, so a bare product id can't be shown.
  if (productId !== undefined) return { error: 'A product citation needs a market' }

  if (regionId !== undefined) {
    if (!dataset.regions.some((region) => region.id === regionId)) {
      return { error: `Unknown region "${regionId}"` }
    }
    return { level: 'region', regionId }
  }

  return { level: 'portfolio' }
}

/** Resolves one citation against the dataset. */
export function resolveCitation(dataset: Dataset, citation: Citation): ResolvedCitation {
  const fallbackLabel = citation.label ?? 'Unnamed source'
  const scope = citationScope(dataset, citation)

  if ('error' in scope) {
    return { status: 'unresolved', citation, label: fallbackLabel, reason: scope.error }
  }

  if (citation.period !== undefined && !dataset.meta.periods.includes(citation.period)) {
    return {
      status: 'unresolved',
      citation,
      label: fallbackLabel,
      reason: `No data for ${citation.period}`,
    }
  }

  const period = citation.period ?? dataset.meta.latestPeriod
  return {
    status: 'resolved',
    citation,
    label: citation.label ?? scopeName(dataset, scope),
    scope,
    period,
    periodGiven: citation.period !== undefined,
    kpis: scopeKpis(dataset, scope, period),
  }
}
