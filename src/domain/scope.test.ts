/**
 * Tests for the drill path: breadcrumbs and children at each level.
 */
import { describe, expect, it } from 'vitest'
import { dataset } from '#/test/dataset'
import { childScopes, scopeKey, scopeLongName, scopeName, scopePath } from './scope'

describe('scopePath', () => {
  it('builds the full breadcrumb for a product', () => {
    const path = scopePath(dataset, { level: 'product', marketId: 'de', productId: 'veltrix' })
    expect(path.map((scope) => scopeName(dataset, scope))).toEqual([
      'Portfolio',
      'Europe',
      'Germany',
      'Veltrix',
    ])
  })
})

describe('childScopes', () => {
  it('goes portfolio → 4 regions → markets → 5 products → nothing', () => {
    expect(childScopes(dataset, { level: 'portfolio' })).toHaveLength(4)
    expect(childScopes(dataset, { level: 'region', regionId: 'eu' }).map(scopeKey)).toEqual([
      'market:de',
      'market:gb',
      'market:fr',
      'market:it',
      'market:es',
    ])
    expect(childScopes(dataset, { level: 'market', marketId: 'de' })).toHaveLength(5)
    expect(childScopes(dataset, { level: 'product', marketId: 'de', productId: 'veltrix' })).toEqual([])
  })
})

describe('scopeLongName', () => {
  it('names a product with its market, and anything else as scopeName does', () => {
    // The assistant header said "Veltrix" while the answer said "Veltrix in Germany".
    expect(scopeLongName(dataset, { level: 'product', marketId: 'de', productId: 'veltrix' })).toBe(
      'Veltrix in Germany',
    )
    expect(scopeLongName(dataset, { level: 'market', marketId: 'de' })).toBe('Germany')
    expect(scopeLongName(dataset, { level: 'portfolio' })).toBe('Portfolio')
  })
})
