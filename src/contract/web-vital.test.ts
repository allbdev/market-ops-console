/** Tests for the WebVital contract: what the vitals endpoint accepts and refuses. */
import { describe, expect, it } from 'vitest'
import { WebVitalSchema } from './web-vital'

const lcp = {
  name: 'LCP',
  value: 812.4,
  rating: 'good',
  id: 'v6-1-2',
  navigationType: 'navigate',
  path: '/alerts',
}

describe('WebVitalSchema', () => {
  it('accepts a measurement from the web-vitals library', () => {
    expect(WebVitalSchema.parse(lcp)).toEqual(lcp)
  })

  it('accepts a measurement without a navigation type', () => {
    const { navigationType: _navigationType, ...rest } = lcp
    expect(WebVitalSchema.safeParse(rest).success).toBe(true)
  })

  it('refuses metrics it does not track, negative values, unknown ratings and full URLs', () => {
    expect(WebVitalSchema.safeParse({ ...lcp, name: 'FID' }).success).toBe(false)
    expect(WebVitalSchema.safeParse({ ...lcp, value: -1 }).success).toBe(false)
    expect(WebVitalSchema.safeParse({ ...lcp, rating: 'great' }).success).toBe(false)
    expect(WebVitalSchema.safeParse({ ...lcp, path: 'https://example.com/' }).success).toBe(false)
  })
})
