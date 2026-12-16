/**
 * The dataset contract: the shape of `data.json` as Zod schemas.
 *
 * The dataset is parsed against this schema once, where it enters the app (the `/api/data`
 * route and the dataset query). Everything downstream can then trust the types. On top of the
 * shape, `DatasetSchema` checks referential integrity (every id a row points at exists), so a
 * broken dataset fails at the boundary instead of rendering a chart with a hole in it.
 */
import { z } from 'zod'
import { MarketStatusSchema } from './market-status'
import { PeriodSchema } from './period'

export const RegionSchema = z.object({
  id: z.string(),
  name: z.string(),
})
export type Region = z.infer<typeof RegionSchema>

export const ProductSchema = z.object({
  id: z.string(),
  name: z.string(),
})
export type Product = z.infer<typeof ProductSchema>

/** Something unusual flagged by the data provider, e.g. Germany's dip in March 2026. */
export const AnomalySchema = z.object({
  period: PeriodSchema,
  type: z.string(),
  note: z.string(),
})
export type Anomaly = z.infer<typeof AnomalySchema>

/**
 * Precomputed figures for a market at the latest period.
 *
 * The app computes revenue, growth and attainment from `series` instead (see
 * `domain/kpis.ts`), so every level and every period uses the same arithmetic. From this
 * object it only uses what the series can't give: `sharePct` (market share is external data),
 * `status` and `anomalies` (judgements made by the business).
 */
export const MarketKpisSchema = z.object({
  revenue: z.number(),
  growthPct: z.number(),
  /** The market's share of its whole market (all vendors), in percent. Not a share of our portfolio. */
  sharePct: z.number(),
  forecastAttainmentPct: z.number(),
  status: MarketStatusSchema,
  anomalies: z.array(AnomalySchema),
})
export type MarketKpis = z.infer<typeof MarketKpisSchema>

export const MarketSchema = z.object({
  id: z.string(),
  name: z.string(),
  /** ISO 3166-1 alpha-3, used to match world-atlas shapes on the map. */
  iso3: z.string().length(3),
  iso2: z.string().length(2),
  regionId: z.string(),
  kpis: MarketKpisSchema,
})
export type Market = z.infer<typeof MarketSchema>

/** One row of the fact table: one product in one market in one month. Money is in `meta.currency`. */
export const SeriesRowSchema = z.object({
  marketId: z.string(),
  productId: z.string(),
  period: PeriodSchema,
  actual: z.number(),
  forecast: z.number(),
  units: z.number(),
  /** `actual` for the same market, product and month one year earlier. */
  priorYear: z.number(),
})
export type SeriesRow = z.infer<typeof SeriesRowSchema>

export const DatasetMetaSchema = z.object({
  /** ISO 4217 code, e.g. `USD`. */
  currency: z.string().length(3),
  /** Every period in the dataset, oldest first. */
  periods: z.array(PeriodSchema).min(1),
  latestPeriod: PeriodSchema,
  generatedAt: z.string(),
})

export const DatasetSchema = z
  .object({
    meta: DatasetMetaSchema,
    regions: z.array(RegionSchema),
    products: z.array(ProductSchema),
    markets: z.array(MarketSchema),
    series: z.array(SeriesRowSchema),
  })
  .superRefine((dataset, context) => {
    const regionIds = new Set(dataset.regions.map((region) => region.id))
    const marketIds = new Set(dataset.markets.map((market) => market.id))
    const productIds = new Set(dataset.products.map((product) => product.id))
    const periods = new Set(dataset.meta.periods)

    if (!periods.has(dataset.meta.latestPeriod)) {
      context.addIssue({ code: 'custom', path: ['meta', 'latestPeriod'], message: 'Not in meta.periods' })
    }

    dataset.markets.forEach((market, index) => {
      if (!regionIds.has(market.regionId)) {
        context.addIssue({
          code: 'custom',
          path: ['markets', index, 'regionId'],
          message: `Unknown region "${market.regionId}"`,
        })
      }
    })

    // Report only the first broken row: with 1,560 rows, one bad id could otherwise flood the error.
    const brokenRowIndex = dataset.series.findIndex(
      (row) => !marketIds.has(row.marketId) || !productIds.has(row.productId) || !periods.has(row.period),
    )
    if (brokenRowIndex !== -1) {
      context.addIssue({
        code: 'custom',
        path: ['series', brokenRowIndex],
        message: 'Row points at an unknown market, product or period',
      })
    }
  })
export type Dataset = z.infer<typeof DatasetSchema>
