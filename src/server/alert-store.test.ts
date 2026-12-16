/** Tests for the in-memory alert store: seeded, validated on write, never shared by reference. */
import { beforeEach, describe, expect, it } from 'vitest'
import { SEED_ALERT_RULES, readAlertRules, replaceAlertRules, resetAlertRules } from './alert-store'

describe('alert store', () => {
  beforeEach(resetAlertRules)

  it('starts with the seed rules', () => {
    expect(readAlertRules()).toEqual(SEED_ALERT_RULES)
  })

  it('saves a valid list', () => {
    const [first] = SEED_ALERT_RULES
    if (!first) throw new Error('The store needs at least one seed rule for this test')
    const result = replaceAlertRules([first])
    expect(result).toEqual({ ok: true, rules: [first] })
    expect(readAlertRules()).toEqual([first])
  })

  it('refuses a list that breaks the contract and keeps what it had', () => {
    const result = replaceAlertRules([{ ...SEED_ALERT_RULES[0], threshold: 900 }])
    expect(result).toEqual({ ok: false, issues: ['Attainment thresholds go from 50% to 150%.'] })
    expect(readAlertRules()).toEqual(SEED_ALERT_RULES)
  })

  it('hands out copies, so changing a result doesn’t change the store', () => {
    readAlertRules().pop()
    expect(readAlertRules()).toHaveLength(SEED_ALERT_RULES.length)
  })
})
