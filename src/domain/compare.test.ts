/** Tests for the radar comparison: which markets are compared, and how they are scaled. */
import { describe, expect, it } from 'vitest'
import { dataset } from '#/test/dataset'
import { PORTFOLIO } from './scope'
import { MAX_COMPARED, comparedMarketIds, radarProfile, radarScales } from './compare'

const MARCH = '2026-03'

describe('comparedMarketIds', () => {
  it('keeps known market ids from the URL, in order, without duplicates, up to the limit', () => {
    expect(comparedMarketIds(dataset, ['de', 'zz', 'gb', 'de', 'fr', 'it', 'es'], PORTFOLIO, MARCH)).toEqual([
      'de',
      'gb',
      'fr',
      'it',
    ])
  })

  it('compares a market with its largest neighbours in the region when the URL names none', () => {
    expect(comparedMarketIds(dataset, [], { level: 'market', marketId: 'de' }, MARCH)).toEqual([
      'de',
      'gb',
      'fr',
      'it',
    ])
  })

  it('follows the market of a product scope', () => {
    const ids = comparedMarketIds(
      dataset,
      [],
      { level: 'product', marketId: 'es', productId: 'veltrix' },
      MARCH,
    )
    expect(ids[0]).toBe('es')
    expect(ids).toHaveLength(MAX_COMPARED)
  })

  it('compares a region’s largest markets, and the largest markets overall at the portfolio', () => {
    const latam = comparedMarketIds(dataset, [], { level: 'region', regionId: 'latam' }, MARCH)
    expect(latam.sort()).toEqual(['br', 'mx'])
    expect(comparedMarketIds(dataset, [], PORTFOLIO, MARCH)).toHaveLength(MAX_COMPARED)
  })

  it('falls back to the default when every id in the URL is unknown', () => {
    expect(comparedMarketIds(dataset, ['zz'], { level: 'market', marketId: 'de' }, MARCH)[0]).toBe('de')
  })
})

describe('radarScales', () => {
  it('spans every market in every period, so a shape only moves when its numbers do', () => {
    const scales = radarScales(dataset)
    expect(scales.revenue.min).toBe(0)
    expect(scales.share.min).toBe(0)
    // Germany's March 2026 dip is the lowest growth in the data.
    expect(scales.growth.min).toBeCloseTo(-31.05, 2)
    expect(scales.attainment.max).toBeGreaterThan(100)
  })
})

describe('radarProfile', () => {
  it('scores Germany in March 2026 at the bottom of the growth axis', () => {
    const profile = radarProfile(dataset, 'de', MARCH, radarScales(dataset))
    expect(profile.name).toBe('Germany')
    expect(profile.values.growth).toBeCloseTo(-31.05, 2)
    expect(profile.scores.growth).toBeCloseTo(0, 5)
    expect(profile.values.share).toBe(8.9)
  })

  it('keeps every score between 0 and 100', () => {
    const scales = radarScales(dataset)
    for (const market of dataset.markets) {
      const { scores } = radarProfile(dataset, market.id, MARCH, scales)
      for (const score of Object.values(scores)) {
        expect(score).toBeGreaterThanOrEqual(0)
        expect(score).toBeLessThanOrEqual(100)
      }
    }
  })
})
