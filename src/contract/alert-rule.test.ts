/** Tests for the alert rule contract: field rules, threshold ranges, and unique names. */
import { describe, expect, it } from 'vitest'
import type { ZodSafeParseResult } from 'zod'
import { AlertRuleListSchema, AlertRuleSchema, alertRuleDraftSchema } from './alert-rule'
import type { AlertRule } from './alert-rule'

const RULE: AlertRule = {
  id: 'rule-1',
  name: 'Attainment below 95%',
  metric: 'attainment',
  operator: 'below',
  threshold: 95,
  scope: { kind: 'all' },
  severity: 'warning',
  enabled: true,
}

function issuesOf(result: ZodSafeParseResult<unknown>) {
  return (result.error?.issues ?? []).map((issue) => ({ path: issue.path.join('.'), message: issue.message }))
}

describe('AlertRuleSchema', () => {
  it('accepts a complete rule', () => {
    expect(AlertRuleSchema.parse(RULE)).toEqual(RULE)
  })

  it('rejects a threshold outside the metric’s range, with the range in the message', () => {
    const result = AlertRuleSchema.safeParse({ ...RULE, threshold: 300 })
    expect(issuesOf(result)).toEqual([
      { path: 'threshold', message: 'Attainment thresholds go from 50% to 150%.' },
    ])
  })

  it('asks for a number when the threshold is missing', () => {
    const result = AlertRuleSchema.safeParse({ ...RULE, threshold: Number.NaN })
    expect(issuesOf(result)).toEqual([{ path: 'threshold', message: 'Enter a number' }])
  })

  it('needs at least one market when the rule names markets', () => {
    const result = AlertRuleSchema.safeParse({ ...RULE, scope: { kind: 'markets', marketIds: [] } })
    expect(issuesOf(result)).toEqual([{ path: 'scope.marketIds', message: 'Choose at least one market' }])
  })

  it('needs a name', () => {
    const result = AlertRuleSchema.safeParse({ ...RULE, name: '   ' })
    expect(issuesOf(result)).toEqual([{ path: 'name', message: 'Give the rule a name' }])
  })
})

describe('AlertRuleListSchema', () => {
  it('rejects two rules with the same name, ignoring case and spaces', () => {
    const result = AlertRuleListSchema.safeParse([
      RULE,
      { ...RULE, id: 'rule-2', name: ' attainment BELOW 95% ' },
    ])
    expect(issuesOf(result)).toEqual([{ path: '1.name', message: 'A rule with this name already exists.' }])
  })
})

describe('alertRuleDraftSchema', () => {
  const draft = {
    name: 'Shrinking markets',
    metric: 'growth',
    operator: 'below',
    threshold: 0,
    scope: { kind: 'all' },
    severity: 'critical',
  } as const

  it('accepts a new rule whose name is free', () => {
    expect(alertRuleDraftSchema(['Attainment below 95%']).safeParse(draft).success).toBe(true)
  })

  it('rejects a name already taken by a saved rule', () => {
    const result = alertRuleDraftSchema(['Shrinking markets']).safeParse(draft)
    expect(issuesOf(result)).toEqual([{ path: 'name', message: 'A rule with this name already exists.' }])
  })
})
