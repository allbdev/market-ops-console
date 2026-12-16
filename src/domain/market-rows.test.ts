/** Tests for the markets table rows and the sparkline's revenue window, on the real dataset. */
import { describe, expect, it } from 'vitest'
import { dataset } from '#/test/dataset'
import { marketTableRows, revenueWindow } from './market-rows'

describe('revenueWindow', () => {
  it('returns the 12 months ending at the period, oldest first', () => {
    const window = revenueWindow(dataset, 'de', '2026-05')
    expect(window).toHaveLength(12)
    expect(window[0]?.period).toBe('2025-06')
    expect(window.at(-1)?.period).toBe('2026-05')
  })

  it('is shorter near the start of the data', () => {
    const window = revenueWindow(dataset, 'de', dataset.meta.periods[2] ?? '2024-08')
    expect(window).toHaveLength(3)
  })

  it('carries Germany’s March 2026 dip', () => {
    const window = revenueWindow(dataset, 'de', '2026-05')
    const march = window.find((point) => point.period === '2026-03')
    expect(march?.revenue).toBe(1211930)
  })
})

describe('marketTableRows', () => {
  const rows = marketTableRows(dataset, '2026-05')

  it('has one row per market with its region name and latest status', () => {
    expect(rows).toHaveLength(13)
    const germany = rows.find((row) => row.marketId === 'de')
    expect(germany?.regionName).toBe('Europe')
    expect(germany?.status).toBe('off_track')
    expect(germany?.statusSeverity).toBe(0)
    expect(germany?.revenue).toBe(1676586)
    expect(germany?.attainmentPct).toBeCloseTo(92.2, 1)
  })

  it('follows the period for revenue but keeps share as the single latest figure', () => {
    const march = marketTableRows(dataset, '2026-03').find((row) => row.marketId === 'de')
    expect(march?.revenue).toBe(1211930)
    expect(march?.sharePct).toBe(rows.find((row) => row.marketId === 'de')?.sharePct)
  })
})
