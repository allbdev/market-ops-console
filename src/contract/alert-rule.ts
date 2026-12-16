/**
 * The alert rule contract: what a user configures in the alert form and what `/api/alerts`
 * stores.
 *
 * Rules matter to the dashboard: a market that matches an active rule gets an alert marker
 * in the table, the risk list and the map. Range checks live here, so the form, the API and
 * the matcher all enforce the same limits.
 */
import { z } from 'zod'

/** The metrics a rule can watch, all in percent. */
export const AlertMetricSchema = z.enum(['growth', 'attainment', 'share'])
export type AlertMetric = z.infer<typeof AlertMetricSchema>

/** Sensible bounds per metric, so a typo like 1000% is caught instead of saved. */
export const ALERT_THRESHOLD_RANGES: Record<AlertMetric, { min: number; max: number }> = {
  growth: { min: -100, max: 100 },
  attainment: { min: 0, max: 200 },
  share: { min: 0, max: 100 },
}

export const AlertScopeSchema = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('all') }),
  z.object({ kind: z.literal('region'), regionId: z.string().min(1, 'Choose a region') }),
  z.object({
    kind: z.literal('markets'),
    marketIds: z.array(z.string()).min(1, 'Choose at least one market'),
  }),
])
export type AlertScope = z.infer<typeof AlertScopeSchema>

export const AlertRuleSchema = z
  .object({
    id: z.string(),
    name: z.string().trim().min(1, 'Give the rule a name').max(60, 'Keep the name under 60 characters'),
    metric: AlertMetricSchema,
    operator: z.enum(['below', 'above']),
    threshold: z.number({ error: 'Enter a number' }),
    scope: AlertScopeSchema,
    severity: z.enum(['info', 'warning', 'critical']),
    enabled: z.boolean(),
  })
  .superRefine((rule, context) => {
    const range = ALERT_THRESHOLD_RANGES[rule.metric]
    if (rule.threshold < range.min || rule.threshold > range.max) {
      context.addIssue({
        code: 'custom',
        path: ['threshold'],
        message: `Enter a value between ${range.min}% and ${range.max}%`,
      })
    }
  })
export type AlertRule = z.infer<typeof AlertRuleSchema>
