/**
 * Tests for locale-aware formatting.
 *
 * Some locales separate the number and the symbol with a no-break space, so assertions on those
 * normalise spaces first instead of hard-coding a particular space character.
 */
import { describe, expect, it } from 'vitest'
import { formatCount, formatMoney, formatPercent, formatPeriod, NOT_AVAILABLE } from './format'

const normaliseSpaces = (text: string) => text.replace(/\s/g, ' ')

describe('formatMoney', () => {
  it('formats whole dollars, or compact for tiles', () => {
    expect(formatMoney(22_850_419, { locale: 'en-US', currency: 'USD' })).toBe('$22,850,419')
    expect(formatMoney(22_850_419, { locale: 'en-US', currency: 'USD', compact: true })).toBe('$22.9M')
  })

  it('follows the locale’s separators', () => {
    expect(normaliseSpaces(formatMoney(1_211_930, { locale: 'de-DE', currency: 'USD' }))).toBe('1.211.930 $')
  })
})

describe('formatPercent', () => {
  it('rounds to one decimal and signs changes on request', () => {
    expect(formatPercent(100.448, { locale: 'en-US' })).toBe('100.4%')
    expect(formatPercent(7.306, { locale: 'en-US', signed: true })).toBe('+7.3%')
    expect(formatPercent(-31.048, { locale: 'en-US', signed: true })).toBe('-31.0%')
  })

  it('shows n/a when the value can’t be computed', () => {
    expect(formatPercent(null, { locale: 'en-US' })).toBe(NOT_AVAILABLE)
  })

  it('uses a decimal comma in pt-BR', () => {
    expect(normaliseSpaces(formatPercent(7.306, { locale: 'pt-BR' }))).toBe('7,3%')
  })
})

describe('formatCount', () => {
  it('groups thousands', () => {
    expect(formatCount(5443, 'en-US')).toBe('5,443')
    expect(formatCount(5443, 'en-US', true)).toBe('5.4K')
  })
})

describe('formatPeriod', () => {
  it('formats a period as a month, independent of time zone', () => {
    expect(formatPeriod('2026-03', 'en-US')).toBe('Mar 2026')
    expect(formatPeriod('2026-03', 'en-US', 'long')).toBe('March 2026')
    expect(formatPeriod('2024-06', 'ja-JP')).toBe('2024年6月')
  })
})
