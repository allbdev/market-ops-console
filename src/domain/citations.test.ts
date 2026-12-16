/**
 * Tests for citation resolution: every canned answer's citations must land on real data, and
 * bad ids must come back unresolved with a reason instead of throwing.
 */
import { describe, expect, it } from 'vitest'
import { FixturesFileSchema } from '#/contract/chat'
import rawFixtures from '#/data/fixtures.json'
import { dataset } from '#/test/dataset'
import { resolveCitation } from './citations'

const fixtures = FixturesFileSchema.parse(rawFixtures)

describe('resolveCitation', () => {
  it('resolves every citation in every fixture', () => {
    const citations = [...fixtures.fixtures, fixtures.default].flatMap((fixture) => fixture.answer.citations)
    expect(citations.length).toBeGreaterThan(0)
    for (const citation of citations) {
      expect(resolveCitation(dataset, citation).status, JSON.stringify(citation)).toBe('resolved')
    }
  })

  it('resolves a product citation to the product scope with its real numbers', () => {
    const resolved = resolveCitation(dataset, { marketId: 'de', productId: 'veltrix', period: '2026-03' })
    expect(resolved).toMatchObject({
      status: 'resolved',
      scope: { level: 'product', marketId: 'de', productId: 'veltrix' },
      period: '2026-03',
      periodGiven: true,
      label: 'Veltrix',
    })
    expect(resolved.status === 'resolved' && resolved.kpis.actual).toBe(427_196)
  })

  it('falls back to the latest period when none is given', () => {
    const resolved = resolveCitation(dataset, { regionId: 'apac' })
    expect(resolved).toMatchObject({ status: 'resolved', period: '2026-05', periodGiven: false })
  })

  it.each([
    [{ marketId: 'atlantis' }, /Unknown market/],
    [{ regionId: 'mars' }, /Unknown region/],
    [{ marketId: 'de', regionId: 'apac' }, /not in region/],
    [{ productId: 'veltrix' }, /needs a market/],
    [{ marketId: 'de', period: '2027-01' }, /No data for 2027-01/],
  ])('leaves %j unresolved with a reason', (citation, reason) => {
    const resolved = resolveCitation(dataset, { ...citation, label: 'Some label' })
    expect(resolved.status).toBe('unresolved')
    expect(resolved.status === 'unresolved' && resolved.reason).toMatch(reason)
    expect(resolved.label).toBe('Some label')
  })
})
