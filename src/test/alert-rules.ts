/**
 * Test and story fixture: the seeded alert rules (the same two every fresh server starts with)
 * and the markers they produce. At May 2026, Germany matches both rules, Italy and the United
 * Kingdom match the attainment rule, and Spain matches the shrinking rule.
 */
import type { Period } from '#/contract/period'
import { alertsByMarket } from '#/domain/alerts'
import type { MarketAlert } from '#/domain/alerts'
import { SEED_ALERT_RULES } from '#/server/alert-store'
import { dataset } from './dataset'

/** The markets the seed rules match in `period`, keyed by market id. */
export function seedAlerts(period: Period = '2026-05'): Map<string, Array<MarketAlert>> {
  return alertsByMarket(dataset, SEED_ALERT_RULES, period)
}

/** No alerts at all, for components where the markers don't matter. */
export const NO_ALERTS: ReadonlyMap<string, ReadonlyArray<MarketAlert>> = new Map()
