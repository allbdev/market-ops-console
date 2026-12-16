/** Tests for the "Matches N now" sentence, against the real dataset at the latest period. */
import { describe, expect, it } from 'vitest'
import { ruleMatches } from '#/domain/alerts'
import { dataset } from '#/test/dataset'
import { matchSummary } from './match-summary'

const LATEST = '2026-05'
const BASE = { scope: { kind: 'all' }, operator: 'below' } as const

describe('matchSummary', () => {
  it('lists each matching market with its value, worst first', () => {
    const matches = ruleMatches(dataset, { ...BASE, metric: 'attainment', threshold: 95 }, LATEST)
    expect(matchSummary(matches, 'attainment', 'en-US')).toBe(
      'Matches 3 now: Germany 92.2%, Italy 93.8%, United Kingdom 94.6%',
    )
  })

  it('signs growth values', () => {
    const matches = ruleMatches(dataset, { ...BASE, metric: 'growth', threshold: 0 }, LATEST)
    expect(matchSummary(matches, 'growth', 'en-US')).toMatch(/^Matches 2 now: Germany -9\.7%, Spain -4\.6%$/)
  })

  it('says so when nothing matches', () => {
    expect(matchSummary([], 'share', 'en-US')).toBe('Matches nothing now')
  })
})
