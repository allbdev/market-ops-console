/**
 * The scope schema: a place in the drill path (portfolio, a region, a market, or a product in a
 * market), as it crosses the wire.
 *
 * The chat request carries the scope the dashboard is showing, so the assistant can answer about
 * it. The domain's `Scope` type is inferred from this schema, so the two can never drift apart.
 * Ids are only checked for shape here; whether they exist is a question for the dataset.
 */
import { z } from 'zod'

export const ScopeSchema = z.discriminatedUnion('level', [
  z.object({ level: z.literal('portfolio') }),
  z.object({ level: z.literal('region'), regionId: z.string().min(1) }),
  z.object({ level: z.literal('market'), marketId: z.string().min(1) }),
  z.object({ level: z.literal('product'), marketId: z.string().min(1), productId: z.string().min(1) }),
])
