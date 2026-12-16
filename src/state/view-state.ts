/**
 * View state: what the user is looking at, kept in the URL.
 *
 * The drill path, the period, the mode, the radar comparison, the map metric and the number
 * locale all live in search params, so a reload or a shared link opens the same view and the
 * back button undoes a drill-down. The schema is the route's `validateSearch`.
 *
 * Every field uses `.catch`, so a hand-edited or outdated link falls back to a sensible view
 * instead of an error page. Ids are checked against the dataset separately (`scopeFromSearch`),
 * because the schema can't know which markets exist.
 */
import { z } from 'zod'
import { PeriodSchema } from '#/contract/period'
import type { Period } from '#/contract/period'
import type { Dataset } from '#/contract/dataset'
import { MAX_COMPARED } from '#/domain/compare'
import { DEFAULT_LOCALE, SUPPORTED_LOCALES } from '#/domain/format'
import { PORTFOLIO } from '#/domain/scope'
import type { Scope } from '#/domain/scope'

export const DashboardModeSchema = z.enum(['executive', 'analyst'])
export type DashboardMode = z.infer<typeof DashboardModeSchema>

/** The KPI the map colours countries by. */
export const MapMetricSchema = z.enum(['attainment', 'growth', 'share'])
export type MapMetric = z.infer<typeof MapMetricSchema>

export const ViewSearchSchema = z.object({
  region: z.string().optional().catch(undefined),
  market: z.string().optional().catch(undefined),
  product: z.string().optional().catch(undefined),
  /** Missing means the latest period in the dataset. */
  period: PeriodSchema.optional().catch(undefined),
  mode: DashboardModeSchema.default('executive').catch('executive'),
  /** Market ids for the radar (analyst view). Empty means the default comparison. */
  compare: z.array(z.string()).max(MAX_COMPARED).default([]).catch([]),
  mapMetric: MapMetricSchema.default('attainment').catch('attainment'),
  locale: z.enum(SUPPORTED_LOCALES).default(DEFAULT_LOCALE).catch(DEFAULT_LOCALE),
})
export type ViewSearch = z.infer<typeof ViewSearchSchema>

/** Defaults, stripped from the URL so links stay short (`/?market=de`, not every field). */
export const VIEW_SEARCH_DEFAULTS = {
  mode: 'executive',
  compare: [],
  mapMetric: 'attainment',
  locale: DEFAULT_LOCALE,
} satisfies Partial<ViewSearch>

/**
 * Turns the drill params in the URL into a scope, using only ids that exist.
 *
 * The deepest valid level wins: `market=de` alone is enough (the region follows from the
 * market). An unknown id is dropped, so a bad link lands one level up instead of on an empty
 * view. A product needs a valid market, because products are only reached through one.
 */
export function scopeFromSearch(
  search: Pick<ViewSearch, 'region' | 'market' | 'product'>,
  dataset: Dataset,
): Scope {
  const market = dataset.markets.find((candidate) => candidate.id === search.market)
  if (market) {
    const productExists = dataset.products.some((product) => product.id === search.product)
    return productExists && search.product !== undefined
      ? { level: 'product', marketId: market.id, productId: search.product }
      : { level: 'market', marketId: market.id }
  }

  const regionExists = dataset.regions.some((region) => region.id === search.region)
  if (regionExists && search.region !== undefined) return { level: 'region', regionId: search.region }

  return PORTFOLIO
}

/** The search params that put the view on `scope`. The inverse of `scopeFromSearch`. */
export function searchForScope(scope: Scope): Pick<ViewSearch, 'region' | 'market' | 'product'> {
  switch (scope.level) {
    case 'portfolio':
      return { region: undefined, market: undefined, product: undefined }
    case 'region':
      return { region: scope.regionId, market: undefined, product: undefined }
    case 'market':
      return { region: undefined, market: scope.marketId, product: undefined }
    case 'product':
      return { region: undefined, market: scope.marketId, product: scope.productId }
  }
}

/** The period to show: the one in the URL if the dataset has it, otherwise the latest. */
export function selectedPeriod(search: Pick<ViewSearch, 'period'>, dataset: Dataset): Period {
  return search.period !== undefined && dataset.meta.periods.includes(search.period)
    ? search.period
    : dataset.meta.latestPeriod
}
