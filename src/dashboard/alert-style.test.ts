/** Tests for the shared alert look: severity styles, the leading severity and the summary text. */
import { describe, expect, it } from 'vitest'
import { seedAlerts } from '#/test/alert-rules'
import { alertCountText, alertSummary, leadingSeverity } from './alert-style'

describe('alert style helpers', () => {
  const germany = seedAlerts().get('de') ?? []

  it('takes the look from the most severe rule', () => {
    expect(leadingSeverity(germany)).toBe('critical')
    expect(leadingSeverity([])).toBeNull()
  })

  it('names every matched rule with its severity, most severe first', () => {
    expect(alertSummary(germany)).toBe('Shrinking markets (critical), Attainment below 95% (warning)')
  })

  it('counts the rules in words', () => {
    expect(alertCountText(1)).toBe('Alert')
    expect(alertCountText(2)).toBe('2 alerts')
  })
})
