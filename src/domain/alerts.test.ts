/** Tests for alert matching, against the real dataset at the latest period (May 2026). */
import { describe, expect, it } from 'vitest'
import type { AlertRule } from '#/contract/alert-rule'
import { dataset } from '#/test/dataset'
import { alertsByMarket, describeRule, ruleMatches } from './alerts'

const LATEST = '2026-05'

function rule(overrides: Partial<AlertRule>): AlertRule {
  return {
    id: 'rule',
    name: 'Rule',
    metric: 'attainment',
    operator: 'below',
    threshold: 95,
    scope: { kind: 'all' },
    severity: 'warning',
    enabled: true,
    ...overrides,
  }
}

describe('ruleMatches', () => {
  it('finds the markets below 95% of forecast, worst first', () => {
    const matches = ruleMatches(dataset, rule({}), LATEST)
    expect(matches.map((match) => match.market.id)).toEqual(['de', 'it', 'gb'])
    expect(matches[0]?.value).toBeCloseTo(92.2, 1)
  })

  it('finds shrinking markets by growth below 0%', () => {
    const matches = ruleMatches(dataset, rule({ metric: 'growth', threshold: 0 }), LATEST)
    expect(matches.map((match) => match.market.id)).toEqual(['de', 'es'])
  })

  it('matches "above" strictly and ranks the highest first', () => {
    const matches = ruleMatches(
      dataset,
      rule({ metric: 'share', operator: 'above', threshold: 28.9 }),
      LATEST,
    )
    expect(matches.map((match) => match.market.id)).toEqual(['cn'])
  })

  it('only looks inside the rule’s region or markets', () => {
    const latam = ruleMatches(
      dataset,
      rule({ metric: 'growth', threshold: 3, scope: { kind: 'region', regionId: 'latam' } }),
      LATEST,
    )
    expect(latam.map((match) => match.market.id)).toEqual(['br'])
    const picked = ruleMatches(dataset, rule({ scope: { kind: 'markets', marketIds: ['gb', 'fr'] } }), LATEST)
    expect(picked.map((match) => match.market.id)).toEqual(['gb'])
  })
})

describe('alertsByMarket', () => {
  it('collects the enabled rules each market matches, most severe first', () => {
    const rules = [
      rule({ id: 'attainment', severity: 'warning' }),
      rule({ id: 'shrinking', metric: 'growth', threshold: 0, severity: 'critical' }),
      rule({ id: 'off', enabled: false }),
    ]
    const alerts = alertsByMarket(dataset, rules, LATEST)
    expect(alerts.get('de')?.map((alert) => alert.rule.id)).toEqual(['shrinking', 'attainment'])
    expect(alerts.get('es')?.map((alert) => alert.rule.id)).toEqual(['shrinking'])
    expect(alerts.has('cn')).toBe(false)
  })
})

describe('describeRule', () => {
  it('says what the rule watches and where', () => {
    expect(describeRule(dataset, rule({}))).toBe('Forecast attainment below 95%, all markets')
    expect(
      describeRule(
        dataset,
        rule({ metric: 'growth', threshold: 3, scope: { kind: 'region', regionId: 'latam' } }),
      ),
    ).toBe('Growth vs prior year below 3%, LATAM')
    expect(describeRule(dataset, rule({ scope: { kind: 'markets', marketIds: ['de', 'it'] } }))).toBe(
      'Forecast attainment below 95%, Germany and Italy',
    )
  })
})
