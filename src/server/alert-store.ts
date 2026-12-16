/**
 * The alert rules, kept in server memory: the mock behind `/api/alerts`.
 *
 * In a real product this would be a database table. Here it is a module-level list, seeded with
 * two example rules so the dashboard shows markers from the first visit. It resets when the
 * server restarts (on Vercel, when a function instance is recycled), which is fine for a demo
 * and is said in the README.
 */
import { AlertRuleListSchema } from '#/contract/alert-rule'
import type { AlertRule } from '#/contract/alert-rule'

/** The rules every fresh server starts with. */
export const SEED_ALERT_RULES: ReadonlyArray<AlertRule> = [
  {
    id: 'seed-attainment-95',
    name: 'Attainment below 95%',
    metric: 'attainment',
    operator: 'below',
    threshold: 95,
    scope: { kind: 'all' },
    severity: 'warning',
    enabled: true,
  },
  {
    id: 'seed-shrinking',
    name: 'Shrinking markets',
    metric: 'growth',
    operator: 'below',
    threshold: 0,
    scope: { kind: 'all' },
    severity: 'critical',
    enabled: true,
  },
]

let storedRules: Array<AlertRule> = [...SEED_ALERT_RULES]

/** The saved rules. A copy, so callers can't change the store by accident. */
export function readAlertRules(): Array<AlertRule> {
  return [...storedRules]
}

/**
 * Replaces the saved rules with `input` after validating it against the contract.
 * Returns the saved list, or the validation issues when the input breaks the contract.
 */
export function replaceAlertRules(
  input: unknown,
): { ok: true; rules: Array<AlertRule> } | { ok: false; issues: Array<string> } {
  const parsed = AlertRuleListSchema.safeParse(input)
  if (!parsed.success) return { ok: false, issues: parsed.error.issues.map((issue) => issue.message) }
  storedRules = parsed.data
  return { ok: true, rules: readAlertRules() }
}

/** Puts the seed rules back. For tests, which share the module between cases. */
export function resetAlertRules(): void {
  storedRules = [...SEED_ALERT_RULES]
}
