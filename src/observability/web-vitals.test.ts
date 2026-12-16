/** Tests for toWebVital: a web-vitals library metric becomes a valid contract measurement. */
import { describe, expect, it } from 'vitest'
import type { Metric } from 'web-vitals'
import { WebVitalSchema } from '#/contract/web-vital'
import { toWebVital } from './web-vitals'

describe('toWebVital', () => {
  it('keeps the fields the contract needs and adds the page path', () => {
    const metric: Metric = {
      name: 'INP',
      value: 48,
      rating: 'good',
      delta: 48,
      id: 'v6-123',
      entries: [],
      navigationId: 1,
      navigationType: 'navigate',
    }
    const vital = toWebVital(metric, '/alerts')
    expect(vital).toEqual({
      name: 'INP',
      value: 48,
      rating: 'good',
      id: 'v6-123',
      navigationType: 'navigate',
      path: '/alerts',
    })
    expect(WebVitalSchema.safeParse(vital).success).toBe(true)
  })
})
