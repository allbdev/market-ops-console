/** Tests for the growth heat map grid: grouping by region and the values in each cell. */
import { describe, expect, it } from 'vitest'
import { dataset } from '#/test/dataset'
import { growthHeatmap } from './heatmap'

describe('growthHeatmap', () => {
  const heatmap = growthHeatmap(dataset)

  it('has one column per period in the dataset, oldest first', () => {
    expect(heatmap.periods).toEqual(dataset.meta.periods)
  })

  it('groups every market under its region, in dataset order', () => {
    expect(heatmap.groups.map((group) => group.region.id)).toEqual(dataset.regions.map((region) => region.id))
    const europe = heatmap.groups.find((group) => group.region.id === 'eu')
    expect(europe?.rows.map((row) => row.market.id)).toEqual(['de', 'gb', 'fr', 'it', 'es'])
    expect(heatmap.groups.flatMap((group) => group.rows)).toHaveLength(dataset.markets.length)
  })

  it('shows Germany’s March 2026 dip as year-on-year growth', () => {
    const germany = heatmap.groups.flatMap((group) => group.rows).find((row) => row.market.id === 'de')
    const march = germany?.cells.find((cell) => cell.period === '2026-03')
    expect(march?.growthPct).toBeCloseTo(-31.05, 2)
    expect(germany?.cells).toHaveLength(dataset.meta.periods.length)
  })
})
