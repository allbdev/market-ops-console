/** Tests for the scope-aware dashboard insights, against the real dataset. */
import { describe, expect, it } from 'vitest'
import { dataset } from '#/test/dataset'
import { PORTFOLIO } from './scope'
import { anomaliesInScope, attentionInScope, marketsInScope, strongestGrower } from './insights'

const LATEST = '2026-05'
const EUROPE = { level: 'region', regionId: 'eu' } as const
const GERMANY = { level: 'market', marketId: 'de' } as const

describe('marketsInScope', () => {
  it('covers every market at the portfolio, a region’s markets, and one market below that', () => {
    expect(marketsInScope(dataset, PORTFOLIO)).toHaveLength(13)
    expect(marketsInScope(dataset, EUROPE).map((market) => market.id)).toEqual(['de', 'gb', 'fr', 'it', 'es'])
    expect(marketsInScope(dataset, { level: 'product', marketId: 'de', productId: 'veltrix' })).toHaveLength(
      1,
    )
  })
})

describe('attentionInScope', () => {
  it('keeps the worst-first order and drops markets outside the scope', () => {
    expect(attentionInScope(dataset, EUROPE, LATEST).map((entry) => entry.market.id)).toEqual([
      'de',
      'es',
      'it',
      'gb',
      'fr',
    ])
    expect(attentionInScope(dataset, { level: 'market', marketId: 'cn' }, LATEST)).toEqual([])
  })
})

describe('strongestGrower', () => {
  it('ranks markets, not regions, at the portfolio level', () => {
    expect(strongestGrower(dataset, PORTFOLIO, LATEST)?.name).toBe('China')
  })

  it('ranks a region’s markets and a market’s products', () => {
    expect(strongestGrower(dataset, EUROPE, LATEST)?.scope).toMatchObject({ level: 'market' })
    expect(strongestGrower(dataset, GERMANY, LATEST)?.scope).toMatchObject({
      level: 'product',
      marketId: 'de',
    })
  })

  it('has nothing to rank below a product', () => {
    expect(
      strongestGrower(dataset, { level: 'product', marketId: 'de', productId: 'veltrix' }, LATEST),
    ).toBeNull()
  })
})

describe('anomaliesInScope', () => {
  it('finds Germany’s March dip from every scope that contains Germany', () => {
    for (const scope of [PORTFOLIO, EUROPE, GERMANY]) {
      expect(anomaliesInScope(dataset, scope).map(({ anomaly }) => anomaly.period)).toEqual(['2026-03'])
    }
    expect(anomaliesInScope(dataset, { level: 'region', regionId: 'apac' })).toEqual([])
  })
})
