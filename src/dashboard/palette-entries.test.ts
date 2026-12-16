/** Tests for paletteEntries: every place in the hierarchy, with the words that find it. */
import { describe, expect, it } from 'vitest'
import { dataset } from '#/test/dataset'
import { paletteEntries, paletteMatchScore } from './palette-entries'

describe('paletteEntries', () => {
  const entries = paletteEntries(dataset)

  it('lists the portfolio first, then each region', () => {
    expect(entries.places.map((entry) => entry.label)).toEqual([
      'Portfolio',
      'North America',
      'Europe',
      'APAC',
      'LATAM',
    ])
    expect(entries.places[0]?.scope).toEqual({ level: 'portfolio' })
    expect(entries.places[2]?.scope).toEqual({ level: 'region', regionId: 'eu' })
  })

  it('finds a market by its ISO codes and shows its region', () => {
    const germany = entries.markets.find((entry) => entry.label === 'Germany')
    expect(germany).toMatchObject({
      id: 'market:de',
      hint: 'Europe',
      scope: { level: 'market', marketId: 'de' },
    })
    expect(germany?.keywords).toEqual(expect.arrayContaining(['DE', 'DEU', 'Europe']))
    expect(entries.markets).toHaveLength(13)
  })

  it('lists every product within every market, since products only exist within one', () => {
    expect(entries.products).toHaveLength(13 * 5)
    expect(entries.products.find((entry) => entry.id === 'product:de:veltrix')).toMatchObject({
      label: 'Veltrix in Germany',
      scope: { level: 'product', marketId: 'de', productId: 'veltrix' },
    })
  })

  it('gives every entry a unique id', () => {
    const ids = [...entries.places, ...entries.markets, ...entries.products].map((entry) => entry.id)
    expect(new Set(ids).size).toBe(ids.length)
  })
})

describe('paletteMatchScore', () => {
  it('keeps an item only when every word typed appears in its words', () => {
    expect(paletteMatchScore('germ', ['Germany', 'DE', 'DEU', 'Europe'])).toBeGreaterThan(0)
    expect(paletteMatchScore('veltrix ger', ['Veltrix in Germany', 'Veltrix', 'Germany'])).toBeGreaterThan(0)
    expect(paletteMatchScore('germ', ['North America', 'na'])).toBe(0)
    expect(
      paletteMatchScore('atlantis', ['Calyx in United States', 'Calyx', 'United States', 'US', 'USA']),
    ).toBe(0)
  })

  it('ranks a match at the start of the name above one inside a word', () => {
    const startOfName = paletteMatchScore('ger', ['Germany', 'Europe'])
    const startOfOtherWord = paletteMatchScore('ger', ['Veltrix in Germany', 'Veltrix'])
    const insideAWord = paletteMatchScore('many', ['Germany'])
    expect(startOfName).toBeGreaterThan(startOfOtherWord)
    expect(startOfOtherWord).toBeGreaterThan(insideAWord)
  })

  it('shows everything for an empty search', () => {
    expect(paletteMatchScore('  ', ['Germany'])).toBe(1)
  })
})
