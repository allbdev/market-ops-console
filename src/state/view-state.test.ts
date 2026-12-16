/**
 * Tests for the URL view state: bad links degrade gracefully, and scope ↔ search round-trips.
 */
import { describe, expect, it } from 'vitest'
import { dataset } from '#/test/dataset'
import { scopeFromSearch, searchForScope, selectedPeriod, ViewSearchSchema } from './view-state'

describe('ViewSearchSchema', () => {
  it('fills in defaults for an empty URL', () => {
    expect(ViewSearchSchema.parse({})).toEqual({
      mode: 'executive',
      compare: [],
      mapMetric: 'attainment',
      locale: 'en-US',
    })
  })

  it('replaces invalid values with defaults instead of failing', () => {
    const search = ViewSearchSchema.parse({
      mode: 'boss',
      period: '2026-13',
      compare: ['de', 'fr', 'it', 'es', 'gb'],
      locale: 'xx-XX',
    })
    expect(search).toMatchObject({ mode: 'executive', period: undefined, compare: [], locale: 'en-US' })
  })
})

describe('scopeFromSearch', () => {
  it('drills to a market from the market id alone', () => {
    expect(scopeFromSearch({ market: 'de' }, dataset)).toEqual({ level: 'market', marketId: 'de' })
  })

  it('drills to a product within a market', () => {
    expect(scopeFromSearch({ market: 'de', product: 'veltrix' }, dataset)).toEqual({
      level: 'product',
      marketId: 'de',
      productId: 'veltrix',
    })
  })

  it('drops unknown ids and lands one level up', () => {
    expect(scopeFromSearch({ region: 'eu', market: 'atlantis' }, dataset)).toEqual({
      level: 'region',
      regionId: 'eu',
    })
    expect(scopeFromSearch({ market: 'de', product: 'ghost' }, dataset)).toEqual({
      level: 'market',
      marketId: 'de',
    })
    expect(scopeFromSearch({ region: 'mars' }, dataset)).toEqual({ level: 'portfolio' })
  })

  it('round-trips with searchForScope', () => {
    const scope = { level: 'product', marketId: 'de', productId: 'veltrix' } as const
    expect(scopeFromSearch(searchForScope(scope), dataset)).toEqual(scope)
  })
})

describe('selectedPeriod', () => {
  it('uses the URL period when the dataset has it, else the latest', () => {
    expect(selectedPeriod({ period: '2026-03' }, dataset)).toBe('2026-03')
    expect(selectedPeriod({ period: '2019-01' }, dataset)).toBe('2026-05')
    expect(selectedPeriod({}, dataset)).toBe('2026-05')
  })
})
