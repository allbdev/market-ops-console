/**
 * Contract tests for the dataset: the real file parses, and broken references are rejected
 * at the boundary instead of reaching a chart.
 */
import { describe, expect, it } from 'vitest'
import rawDataset from '#/data/data.json'
import { DatasetSchema } from './dataset'

describe('DatasetSchema', () => {
  it('accepts the real dataset', () => {
    const result = DatasetSchema.safeParse(rawDataset)
    expect(result.success).toBe(true)
    expect(result.data?.markets).toHaveLength(13)
    expect(result.data?.series).toHaveLength(13 * 5 * 24)
  })

  it('rejects a series row that points at an unknown market', () => {
    const broken = {
      ...rawDataset,
      series: [{ ...rawDataset.series[0], marketId: 'atlantis' }, ...rawDataset.series.slice(1)],
    }
    const result = DatasetSchema.safeParse(broken)
    expect(result.success).toBe(false)
    expect(result.error?.issues[0]?.path).toEqual(['series', 0])
  })

  it('rejects a market in an unknown region', () => {
    const broken = {
      ...rawDataset,
      markets: [{ ...rawDataset.markets[0], regionId: 'mars' }, ...rawDataset.markets.slice(1)],
    }
    expect(DatasetSchema.safeParse(broken).success).toBe(false)
  })

  it('rejects a malformed period', () => {
    const broken = { ...rawDataset, meta: { ...rawDataset.meta, latestPeriod: '2026-13' } }
    expect(DatasetSchema.safeParse(broken).success).toBe(false)
  })
})
