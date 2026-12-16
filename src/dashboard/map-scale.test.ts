/** Tests for the map's colour bands and the values the map colours by. */
import { describe, expect, it } from 'vitest'
import { dataset } from '#/test/dataset'
import { bandIndex, fillFor, MAP_SCALES, mapValues, NO_VALUE_FILL } from './map-scale'

describe('bandIndex', () => {
  const edges = [94, 97, 100, 102, 104]

  it('puts values below the first edge in band 0 and above the last in the top band', () => {
    expect(bandIndex(80, edges)).toBe(0)
    expect(bandIndex(110, edges)).toBe(5)
  })

  it('puts a value equal to an edge in the band above it', () => {
    expect(bandIndex(100, edges)).toBe(3)
    expect(bandIndex(99.99, edges)).toBe(2)
  })
})

describe('MAP_SCALES', () => {
  it('has one label and one colour per band for every metric', () => {
    for (const scale of Object.values(MAP_SCALES)) {
      expect(scale.labels).toHaveLength(scale.edges.length + 1)
      expect(scale.fillClasses).toHaveLength(scale.edges.length + 1)
      expect(scale.swatchClasses).toHaveLength(scale.edges.length + 1)
    }
  })
})

describe('fillFor', () => {
  it('uses the no-data fill when there is no value', () => {
    expect(fillFor(null, MAP_SCALES.attainment)).toBe(NO_VALUE_FILL)
  })

  it('colours Germany’s May attainment (92.2%) in the lowest band', () => {
    const value = mapValues(dataset, 'attainment', '2026-05').get('de') ?? null
    expect(fillFor(value, MAP_SCALES.attainment)).toBe('fill-diverging-1')
  })
})

describe('mapValues', () => {
  it('computes attainment and growth for the period, and takes share from the dataset', () => {
    expect(mapValues(dataset, 'growth', '2026-03').get('de')).toBeCloseTo(-31.05, 1)
    expect(mapValues(dataset, 'share', '2026-03').get('cn')).toBe(37.2)
    expect(mapValues(dataset, 'attainment', '2026-05').size).toBe(13)
  })
})
