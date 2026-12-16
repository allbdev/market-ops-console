/**
 * Scope: where the user is in the drill path (Portfolio › Europe › Germany › Veltrix).
 *
 * Pure data and pure functions, no React and no I/O. A scope picks which fact-table rows
 * count, and it knows its own children (portfolio → regions → markets → products), which is
 * what drill-down and the breakdown tables need.
 */
import type { z } from 'zod'
import type { Dataset, SeriesRow } from '#/contract/dataset'
import type { ScopeSchema } from '#/contract/scope'

/** A place in the drill path. Inferred from the wire schema, which the chat request also uses. */
export type Scope = z.infer<typeof ScopeSchema>

export const PORTFOLIO: Scope = { level: 'portfolio' }

/** True when the fact-table row belongs to the scope. */
export function rowInScope(row: SeriesRow, scope: Scope, marketRegion: ReadonlyMap<string, string>): boolean {
  switch (scope.level) {
    case 'portfolio':
      return true
    case 'region':
      return marketRegion.get(row.marketId) === scope.regionId
    case 'market':
      return row.marketId === scope.marketId
    case 'product':
      return row.marketId === scope.marketId && row.productId === scope.productId
  }
}

/** Market id → region id, built once per dataset so filtering rows is a map lookup. */
export function marketRegionIndex(dataset: Dataset): Map<string, string> {
  return new Map(dataset.markets.map((market) => [market.id, market.regionId]))
}

/** The scope's display name, e.g. "Europe" or "Veltrix". Unknown ids fall back to the raw id. */
export function scopeName(dataset: Dataset, scope: Scope): string {
  switch (scope.level) {
    case 'portfolio':
      return 'Portfolio'
    case 'region':
      return dataset.regions.find((region) => region.id === scope.regionId)?.name ?? scope.regionId
    case 'market':
      return dataset.markets.find((market) => market.id === scope.marketId)?.name ?? scope.marketId
    case 'product':
      return dataset.products.find((product) => product.id === scope.productId)?.name ?? scope.productId
  }
}

/**
 * The scope's name in full: a product with its market ("Veltrix in Germany"), anything else as
 * `scopeName` gives it. Used where the name stands alone, without the breadcrumb around it to
 * say which market a product is in (the assistant's "Answering about" label, its answers).
 */
export function scopeLongName(dataset: Dataset, scope: Scope): string {
  if (scope.level !== 'product') return scopeName(dataset, scope)
  const market = scopeName(dataset, { level: 'market', marketId: scope.marketId })
  return `${scopeName(dataset, scope)} in ${market}`
}

/**
 * The drill path from the portfolio down to `scope`, for the breadcrumb.
 * `[Portfolio, Europe, Germany, Veltrix]` for a product scope.
 */
export function scopePath(dataset: Dataset, scope: Scope): Array<Scope> {
  if (scope.level === 'portfolio') return [PORTFOLIO]
  if (scope.level === 'region') return [PORTFOLIO, scope]

  const regionId = dataset.markets.find((market) => market.id === scope.marketId)?.regionId
  const regionPath: Array<Scope> = regionId ? [PORTFOLIO, { level: 'region', regionId }] : [PORTFOLIO]
  const marketScope: Scope = { level: 'market', marketId: scope.marketId }

  return scope.level === 'market' ? [...regionPath, marketScope] : [...regionPath, marketScope, scope]
}

/** The scopes one level down: regions of the portfolio, markets of a region, products of a market. */
export function childScopes(dataset: Dataset, scope: Scope): Array<Scope> {
  switch (scope.level) {
    case 'portfolio':
      return dataset.regions.map((region) => ({ level: 'region', regionId: region.id }))
    case 'region':
      return dataset.markets
        .filter((market) => market.regionId === scope.regionId)
        .map((market) => ({ level: 'market', marketId: market.id }))
    case 'market':
      return dataset.products.map((product) => ({
        level: 'product',
        marketId: scope.marketId,
        productId: product.id,
      }))
    case 'product':
      return []
  }
}

/** A stable string key for a scope, for React keys and maps. */
export function scopeKey(scope: Scope): string {
  switch (scope.level) {
    case 'portfolio':
      return 'portfolio'
    case 'region':
      return `region:${scope.regionId}`
    case 'market':
      return `market:${scope.marketId}`
    case 'product':
      return `product:${scope.marketId}:${scope.productId}`
  }
}

/**
 * True when every id in the scope exists in the dataset. Scopes that arrive over the wire (the
 * chat request's context) are only shape-checked by Zod, so the server checks them here.
 */
export function scopeExists(dataset: Dataset, scope: Scope): boolean {
  const hasMarket = (marketId: string) => dataset.markets.some((market) => market.id === marketId)
  switch (scope.level) {
    case 'portfolio':
      return true
    case 'region':
      return dataset.regions.some((region) => region.id === scope.regionId)
    case 'market':
      return hasMarket(scope.marketId)
    case 'product':
      return hasMarket(scope.marketId) && dataset.products.some((product) => product.id === scope.productId)
  }
}
