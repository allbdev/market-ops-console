/** Tests for the view summary the assistant gives about the dashboard's current view. */
import { describe, expect, it } from 'vitest'
import { dataset } from '#/test/dataset'
import { resolveCitation } from './citations'
import { formatPercent } from './format'
import { strongestGrower } from './insights'
import { breakdown, scopeKpis } from './kpis'
import { PORTFOLIO } from './scope'
import { summariseView } from './view-summary'

const LATEST = '2026-05'
const GERMANY = { level: 'market', marketId: 'de' } as const
const EUROPE = { level: 'region', regionId: 'eu' } as const

describe('summariseView', () => {
  it('states a market’s numbers exactly as the dashboard computes them', () => {
    const kpis = scopeKpis(dataset, GERMANY, LATEST)
    const { text } = summariseView(dataset, GERMANY, LATEST)

    expect(text).toMatch(/^Germany, May 2026: Revenue was \$[\d.]+[KM] against a \$[\d.]+[KM] forecast/)
    expect(text).toContain(`${formatPercent(kpis.attainmentPct, { locale: 'en-US' })} of forecast`)
    expect(text).toContain(
      `${formatPercent(kpis.growthPct, { locale: 'en-US', signed: true })} versus May 2025`,
    )
    expect(text).toContain('Its status in the latest data is off track.')
  })

  it('names the product furthest behind forecast, saying what it is measured by', () => {
    const weakest = [...breakdown(dataset, GERMANY, LATEST)].sort(
      (a, b) => (a.attainmentPct ?? 0) - (b.attainmentPct ?? 0),
    )[0]
    expect(summariseView(dataset, GERMANY, LATEST).text).toContain(
      `The product furthest behind forecast is ${weakest?.name}, at`,
    )
  })

  it('says so when that product is also the one the dashboard shows as growing best', () => {
    // In Germany, May 2026, Nuvora shrinks the least (the tile's "Strongest product") and is the
    // furthest behind forecast. "The weakest product is Nuvora" next to that tile read as a
    // contradiction, so the answer names both measures.
    const { text } = summariseView(dataset, GERMANY, LATEST)
    expect(strongestGrower(dataset, GERMANY, LATEST)?.name).toBe('Nuvora')
    expect(text).toContain('The product furthest behind forecast is Nuvora')
    expect(text).toContain(
      'the best growth of the products here, which is why the dashboard shows it as the strongest',
    )
    expect(text).not.toContain('weakest')
  })

  it('counts flagged markets and names the weakest market for a region and the portfolio', () => {
    expect(summariseView(dataset, EUROPE, LATEST).text).toContain('markets are off track and')
    expect(summariseView(dataset, EUROPE, LATEST).text).toContain(
      'The market furthest behind forecast is Germany',
    )
    expect(summariseView(dataset, PORTFOLIO, LATEST).text).toMatch(/^Portfolio, May 2026:/)
    expect(summariseView(dataset, PORTFOLIO, LATEST).text).toContain('of 13 markets are off track')
  })

  it('mentions an anomaly only once it has happened', () => {
    expect(summariseView(dataset, GERMANY, LATEST).text).toContain(
      'The data provider flagged Germany in March 2026: Revenue fell 27% versus the prior month.',
    )
    expect(summariseView(dataset, GERMANY, '2026-02').text).not.toContain('flagged')
  })

  it('cites the view, the weakest part and the anomaly, and every citation resolves', () => {
    const { citations } = summariseView(dataset, GERMANY, LATEST)
    expect(citations[0]).toEqual({ marketId: 'de', period: LATEST, label: 'Germany, May 2026' })
    expect(citations[1]).toMatchObject({ marketId: 'de', period: LATEST })
    expect(citations[1]?.productId).toBeDefined()
    expect(citations[2]).toEqual({ marketId: 'de', period: '2026-03', label: 'Germany, Mar 2026' })
    for (const citation of citations) expect(resolveCitation(dataset, citation).status).toBe('resolved')

    const portfolio = summariseView(dataset, PORTFOLIO, LATEST).citations
    expect(portfolio[0]).toEqual({ period: LATEST, label: 'Portfolio, May 2026' })
    for (const citation of portfolio) expect(resolveCitation(dataset, citation).status).toBe('resolved')
  })

  it('has no status or weakest part for a product, only its numbers', () => {
    const { text, citations } = summariseView(
      dataset,
      { level: 'product', marketId: 'de', productId: 'veltrix' },
      LATEST,
    )
    expect(text).toMatch(/^Veltrix in Germany, May 2026: Revenue was/)
    expect(text).not.toContain('status')
    expect(text).not.toContain('weakest')
    expect(citations[0]).toEqual({
      marketId: 'de',
      productId: 'veltrix',
      period: LATEST,
      label: 'Veltrix in Germany, May 2026',
    })
  })
})
