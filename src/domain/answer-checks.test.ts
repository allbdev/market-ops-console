/**
 * Tests for "Check against the data", run on the real canned answers: the known conflicts are
 * found, and the answers that agree with the data produce no note at all.
 */
import { describe, expect, it } from 'vitest'
import { FixturesFileSchema } from '#/contract/chat'
import rawFixtures from '#/data/fixtures.json'
import { dataset } from '#/test/dataset'
import { checkAnswerAgainstData } from './answer-checks'

const fixtures = FixturesFileSchema.parse(rawFixtures)
const textOf = (id: string) => fixtures.fixtures.find((fixture) => fixture.id === id)?.answer.text ?? ''
const check = (text: string) => checkAnswerAgainstData(text, dataset, '2026-05')

describe('checkAnswerAgainstData', () => {
  it('flags the at-risk answer naming 3 markets when the data flags 6', () => {
    expect(check(textOf('at-risk'))).toEqual([
      {
        rule: 'count',
        message:
          'The answer names 3 markets, but the dataset flags 6: Germany and Spain off track; ' +
          'Italy, United Kingdom, Brazil and France at risk.',
      },
    ])
  })

  it('flags the summary calling flagged markets close to plan, and the wrong largest market', () => {
    const conflicts = check(textOf('summary-long'))
    expect(conflicts.map((conflict) => conflict.rule)).toEqual(['status', 'largest'])
    expect(conflicts[0]?.message).toBe(
      'The answer says United Kingdom, France and Spain are close to plan, but the dataset has ' +
        'United Kingdom at risk, France at risk and Spain off track.',
    )
    expect(conflicts[1]?.message).toMatch(/calls United States the largest market, but China is larger/)
  })

  it.each(['germany-dip', 'apac-vs-europe', 'forecast-miss', 'next-year'])(
    'finds nothing to flag in the %s answer',
    (id) => {
      expect(check(textOf(id))).toEqual([])
    },
  )

  it('flags a market called off track that the data has on track', () => {
    expect(check('China is off track this month.')).toEqual([
      { rule: 'status', message: 'The answer says China is off track, but the dataset has China on track.' },
    ])
  })

  it('skips a clause whose wording is mixed, instead of guessing', () => {
    expect(check('Spain is close to plan but below forecast')).toEqual([])
  })

  it('accepts a correct count and a correct largest market', () => {
    expect(check('Six markets are at risk or off track. China is the largest market.')).toEqual([])
  })
})
