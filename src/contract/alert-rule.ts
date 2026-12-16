/**
 * The alert rule contract: what a user configures in the alert form and what `/api/alerts`
 * stores.
 *
 * Rules matter to the dashboard: a market that matches an active rule gets an alert marker
 * in the table, the risk list and the map. Range checks and the unique-name rule live here, so
 * the form, the API and the matcher all enforce the same limits.
 */
import { z } from 'zod'

/** The metrics a rule can watch, all in percent. */
export const AlertMetricSchema = z.enum(['growth', 'attainment', 'share'])
export type AlertMetric = z.infer<typeof AlertMetricSchema>

/** How each metric is named in the form and in rule summaries. */
export const ALERT_METRIC_LABELS: Record<AlertMetric, string> = {
  attainment: 'Forecast attainment',
  growth: 'Growth vs prior year',
  share: 'Market share',
}

/**
 * Sensible bounds per metric, so a typo like 1000% is caught instead of saved. Wide enough for
 * any real rule on this data (growth runs from about -31% to +18%).
 */
export const ALERT_THRESHOLD_RANGES: Record<AlertMetric, { min: number; max: number }> = {
  growth: { min: -50, max: 50 },
  attainment: { min: 50, max: 150 },
  share: { min: 0, max: 100 },
}

/** The hint and error shown for a metric's threshold, e.g. "Attainment thresholds go from 50% to 150%." */
export function thresholdRangeMessage(metric: AlertMetric): string {
  const range = ALERT_THRESHOLD_RANGES[metric]
  const subject = { attainment: 'Attainment', growth: 'Growth', share: 'Share' }[metric]
  return `${subject} thresholds go from ${range.min}% to ${range.max}%.`
}

export const AlertOperatorSchema = z.enum(['below', 'above'])
export type AlertOperator = z.infer<typeof AlertOperatorSchema>

export const AlertSeveritySchema = z.enum(['info', 'warning', 'critical'])
export type AlertSeverity = z.infer<typeof AlertSeveritySchema>

export const AlertScopeSchema = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('all') }),
  z.object({ kind: z.literal('region'), regionId: z.string().min(1, 'Choose a region') }),
  z.object({
    kind: z.literal('markets'),
    marketIds: z.array(z.string()).min(1, 'Choose at least one market'),
  }),
])
export type AlertScope = z.infer<typeof AlertScopeSchema>

/** What the user fills in. The saved rule adds an id and an on/off switch. */
const alertRuleFields = {
  name: z.string().trim().min(1, 'Give the rule a name').max(60, 'Keep the name under 60 characters'),
  metric: AlertMetricSchema,
  operator: AlertOperatorSchema,
  // NaN is what an empty number input gives; Zod rejects it with this message.
  threshold: z.number({ error: 'Enter a number' }),
  scope: AlertScopeSchema,
  severity: AlertSeveritySchema,
}

function checkThresholdRange(rule: { metric: AlertMetric; threshold: number }, context: z.RefinementCtx) {
  const range = ALERT_THRESHOLD_RANGES[rule.metric]
  if (rule.threshold < range.min || rule.threshold > range.max) {
    context.addIssue({ code: 'custom', path: ['threshold'], message: thresholdRangeMessage(rule.metric) })
  }
}

/** Names compare without case or surrounding spaces: "Shrinking markets" equals " shrinking MARKETS". */
function nameKey(name: string): string {
  return name.trim().toLowerCase()
}

const DUPLICATE_NAME_MESSAGE = 'A rule with this name already exists.'

export const AlertRuleSchema = z
  .object({ id: z.string().min(1), ...alertRuleFields, enabled: z.boolean() })
  .superRefine(checkThresholdRange)
export type AlertRule = z.infer<typeof AlertRuleSchema>

/** The full list `/api/alerts` stores and returns: rule names are unique. */
export const AlertRuleListSchema = z.array(AlertRuleSchema).superRefine((rules, context) => {
  const seen = new Set<string>()
  rules.forEach((rule, index) => {
    const key = nameKey(rule.name)
    if (seen.has(key))
      context.addIssue({ code: 'custom', path: [index, 'name'], message: DUPLICATE_NAME_MESSAGE })
    seen.add(key)
  })
})

/**
 * The form's schema for a new rule. It takes the names already saved, because "this name is
 * taken" can only be checked against them.
 */
export function alertRuleDraftSchema(existingNames: ReadonlyArray<string>) {
  const taken = new Set(existingNames.map(nameKey))
  return z
    .object(alertRuleFields)
    .superRefine(checkThresholdRange)
    .superRefine((draft, context) => {
      if (taken.has(nameKey(draft.name))) {
        context.addIssue({ code: 'custom', path: ['name'], message: DUPLICATE_NAME_MESSAGE })
      }
    })
}
export type AlertRuleDraft = z.infer<ReturnType<typeof alertRuleDraftSchema>>
