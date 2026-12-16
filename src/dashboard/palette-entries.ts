/**
 * The places the command palette can jump to: the portfolio, every region, every market and
 * every product within a market, built from the dataset.
 *
 * Pure data, no React: the palette renders these and filters them with cmdk. Each entry
 * carries the words a user might type for it (ISO codes, the parent region or market), so
 * "de", "deu" and "germ" all find Germany.
 */
import type { Dataset } from '#/contract/dataset'
import type { Scope } from '#/domain/scope'

/** One destination in the palette. */
export interface PaletteEntry {
  /** Unique within the palette, also cmdk's item value. */
  id: string
  /** What the item shows, e.g. "Germany" or "Veltrix in Germany". */
  label: string
  /** Secondary text at the right edge, e.g. the market's region. */
  hint: string
  /** Extra words that match the search without being shown. */
  keywords: Array<string>
  scope: Scope
}

/** The palette's destinations, grouped the way the palette shows them. */
export interface PaletteEntries {
  /** The portfolio and the regions. */
  places: Array<PaletteEntry>
  markets: Array<PaletteEntry>
  /** Every product in every market ("Veltrix in Germany"): products only exist within a market. */
  products: Array<PaletteEntry>
}

/** Builds the palette's destinations from the dataset, in the dataset's order. */
export function paletteEntries(dataset: Dataset): PaletteEntries {
  const regionName = new Map(dataset.regions.map((region) => [region.id, region.name]))

  const places: Array<PaletteEntry> = [
    {
      id: 'portfolio',
      label: 'Portfolio',
      hint: 'Everything',
      keywords: ['all', 'total'],
      scope: { level: 'portfolio' },
    },
    ...dataset.regions.map((region) => ({
      id: `region:${region.id}`,
      label: region.name,
      hint: 'Region',
      keywords: [region.id],
      scope: { level: 'region', regionId: region.id } as const,
    })),
  ]

  const markets = dataset.markets.map((market) => {
    const region = regionName.get(market.regionId) ?? market.regionId
    return {
      id: `market:${market.id}`,
      label: market.name,
      hint: region,
      keywords: [market.iso2, market.iso3, region],
      scope: { level: 'market', marketId: market.id } as const,
    }
  })

  const products = dataset.markets.flatMap((market) =>
    dataset.products.map((product) => ({
      id: `product:${market.id}:${product.id}`,
      label: `${product.name} in ${market.name}`,
      hint: 'Product',
      keywords: [product.name, market.name, market.iso2, market.iso3],
      scope: { level: 'product', marketId: market.id, productId: product.id } as const,
    })),
  )

  return { places, markets, products }
}

/**
 * How well a search matches an item's words, for cmdk's `filter`: 0 hides the item, higher
 * ranks it first. Every word typed must appear in the item's words (case-insensitive); a word
 * that starts the item's name ranks highest, then one that starts any word.
 *
 * cmdk's default matching is fuzzy (letters in order anywhere), which in this palette let
 * "germ" rank "North America" first and "atlantis" match several products. Plain word matching
 * is more predictable for a list of names.
 */
export function paletteMatchScore(search: string, words: ReadonlyArray<string>): number {
  const queryWords = search
    .toLowerCase()
    .split(/\s+/)
    .filter((word) => word !== '')
  if (queryWords.length === 0) return 1

  const haystack = words.join(' ').toLowerCase()
  const name = (words[0] ?? '').toLowerCase()
  const wordStarts = haystack.split(/[\s,]+/)

  let score = 0
  for (const queryWord of queryWords) {
    if (!haystack.includes(queryWord)) return 0
    if (name.startsWith(queryWord)) score += 3
    else if (wordStarts.some((word) => word.startsWith(queryWord))) score += 2
    else score += 1
  }
  return score / (queryWords.length * 3)
}
