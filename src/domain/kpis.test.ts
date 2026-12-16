/**
 * Tests for aggregation and KPIs against the real dataset.
 *
 * Expected values were computed independently from `data.json` (a separate script summing the
 * raw rows), not by running this code, so these tests check the maths rather than repeat it.
 */
import { describe, expect, it } from 'vitest'
import { dataset } from '#/test/dataset'
import { totalsAt, totalsByPeriod } from './aggregate'
import {
  attainmentPct,
  breakdown,
  changePct,
  marketsNeedingAttention,
  previousPeriod,
  scopeKpis,
  scopeTrend,
  topMovers,
} from './kpis'
import { PORTFOLIO } from './scope'

const LATEST = '2026-05'
const GERMANY = { level: 'market', marketId: 'de' } as const

describe('changePct and attainmentPct', () => {
  it('compute percentages in percent units', () => {
    expect(changePct(110, 100)).toBeCloseTo(10)
    expect(attainmentPct(95, 100)).toBeCloseTo(95)
  })

  it('return null instead of Infinity when the base is zero', () => {
    expect(changePct(5, 0)).toBeNull()
    expect(attainmentPct(5, 0)).toBeNull()
  })
})

describe('aggregation', () => {
  it('sums the whole portfolio for the latest period', () => {
    expect(totalsAt(dataset, PORTFOLIO, LATEST)).toMatchObject({
      actual: 22_850_419,
      forecast: 22_748_448,
      priorYear: 21_294_644,
    })
  })

  it('makes the portfolio exactly the sum of its regions', () => {
    const regionTotal = breakdown(dataset, PORTFOLIO, LATEST).reduce((sum, region) => sum + region.actual, 0)
    expect(regionTotal).toBe(22_850_419)
  })

  it('returns one entry per period, oldest first', () => {
    const periods = [...totalsByPeriod(dataset, GERMANY).keys()]
    expect(periods).toEqual(dataset.meta.periods)
  })
})

describe('scopeKpis', () => {
  it('computes the portfolio headline numbers', () => {
    const kpis = scopeKpis(dataset, PORTFOLIO, LATEST)
    expect(kpis.growthPct).toBeCloseTo(7.31, 2)
    expect(kpis.attainmentPct).toBeCloseTo(100.45, 2)
  })

  it('shows the Germany March 2026 dip, year on year and month on month', () => {
    const march = scopeKpis(dataset, GERMANY, '2026-03')
    expect(march.actual).toBe(1_211_930)
    expect(march.forecast).toBe(1_314_025)
    expect(march.growthPct).toBeCloseTo(-31.05, 2)
    expect(march.momPct).toBeCloseTo(-27.21, 2)
  })

  it('has no month-on-month change in the first period', () => {
    expect(scopeKpis(dataset, GERMANY, '2024-06').momPct).toBeNull()
  })

  it('matches the precomputed growth for every market', () => {
    for (const market of dataset.markets) {
      const kpis = scopeKpis(dataset, { level: 'market', marketId: market.id }, LATEST)
      expect(kpis.growthPct, market.id).toBeCloseTo(market.kpis.growthPct, 1)
    }
  })

  it('names the scope', () => {
    expect(scopeKpis(dataset, { level: 'product', marketId: 'de', productId: 'veltrix' }, LATEST).name).toBe(
      'Veltrix',
    )
  })
})

describe('breakdown', () => {
  it('gives each region its attainment and growth', () => {
    const regions = Object.fromEntries(
      breakdown(dataset, PORTFOLIO, LATEST).map((region) => [region.name, region]),
    )
    expect(regions['APAC']?.attainmentPct).toBeCloseTo(104.86, 2)
    expect(regions['APAC']?.growthPct).toBeCloseTo(11.55, 2)
    expect(regions['Europe']?.attainmentPct).toBeCloseTo(95.39, 2)
    expect(regions['North America']?.growthPct).toBeCloseTo(10.23, 2)
    expect(regions['LATAM']?.attainmentPct).toBeCloseTo(97.99, 2)
  })
})

describe('scopeTrend', () => {
  it('puts Germany’s lowest growth in March 2026', () => {
    const trend = scopeTrend(dataset, GERMANY)
    const lowest = trend.reduce((worst, point) =>
      (point.growthPct ?? Infinity) < (worst.growthPct ?? Infinity) ? point : worst,
    )
    expect(trend).toHaveLength(24)
    expect(lowest.period).toBe('2026-03')
  })
})

describe('topMovers', () => {
  it('ranks markets by year-on-year growth', () => {
    const { gainers, decliners } = topMovers(dataset, LATEST, 2)
    expect(gainers.map((market) => market.name)).toEqual(['China', 'France'])
    expect(decliners.map((market) => market.name)).toEqual(['Germany', 'Spain'])
  })
})

describe('marketsNeedingAttention', () => {
  it('lists the 6 flagged markets, off track first, then by lowest attainment', () => {
    const flagged = marketsNeedingAttention(dataset, LATEST)
    expect(flagged.map((entry) => entry.market.id)).toEqual(['de', 'es', 'it', 'gb', 'br', 'fr'])
  })

  it('carries the provider’s latest anomaly with its month, so it isn’t read as current', () => {
    const germany = marketsNeedingAttention(dataset, LATEST).find((entry) => entry.market.id === 'de')
    expect(germany?.anomaly).toEqual({
      period: '2026-03',
      type: 'dip',
      note: expect.stringMatching(/fell 27%/),
    })
  })

  it('leaves out an anomaly that happened after the selected month', () => {
    const germany = marketsNeedingAttention(dataset, '2026-01').find((entry) => entry.market.id === 'de')
    expect(germany?.anomaly).toBeNull()
  })
})

describe('previousPeriod', () => {
  it('steps back one month, and stops at the first one', () => {
    expect(previousPeriod(dataset, '2026-03')).toBe('2026-02')
    expect(previousPeriod(dataset, '2024-06')).toBeNull()
  })
})
