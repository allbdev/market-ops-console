/** Tests for the months a replay walks through. */
import { describe, expect, it } from 'vitest'
import { REPLAY_MONTHS, replayPeriods } from './replay'

const PERIODS = [
  '2025-01',
  '2025-02',
  '2025-03',
  '2025-04',
  '2025-05',
  '2025-06',
  '2025-07',
  '2025-08',
  '2025-09',
  '2025-10',
  '2025-11',
  '2025-12',
  '2026-01',
  '2026-02',
]

describe('replayPeriods', () => {
  it('from the latest month, plays the last year, oldest first, ending at the latest', () => {
    const months = replayPeriods(PERIODS, '2026-02')
    expect(months).toHaveLength(REPLAY_MONTHS)
    expect(months[0]).toBe('2025-03')
    expect(months.at(-1)).toBe('2026-02')
  })

  it('from an earlier month, starts where the user is', () => {
    expect(replayPeriods(PERIODS, '2025-11')).toEqual(['2025-11', '2025-12', '2026-01', '2026-02'])
  })

  it('plays the whole history when it is shorter than a year', () => {
    expect(replayPeriods(['2026-01', '2026-02', '2026-03'], '2026-03')).toEqual([
      '2026-01',
      '2026-02',
      '2026-03',
    ])
  })

  it('has nothing to play for a month that is not in the data', () => {
    expect(replayPeriods(PERIODS, '1999-01')).toEqual([])
  })
})
