/**
 * A market's health flag, as it appears in `data.json` (`markets[].kpis.status`).
 *
 * Lives in its own module so UI components can depend on the status type without pulling in
 * the whole dataset schema.
 */
import { z } from 'zod'

export const MarketStatusSchema = z.enum(['on_track', 'at_risk', 'off_track'])
export type MarketStatus = z.infer<typeof MarketStatusSchema>
