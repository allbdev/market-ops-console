/** Tests for CompareRadarChart: the screen-reader summary stands in for the drawing. */
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { radarProfile, radarScales } from '#/domain/compare'
import { dataset } from '#/test/dataset'
import { CompareRadarChart } from './compare-radar-chart'

describe('CompareRadarChart', () => {
  it('is a figure captioned with the summary', () => {
    const scales = radarScales(dataset)
    const profiles = ['de', 'gb'].map((id) => radarProfile(dataset, id, '2026-03', scales))
    render(<CompareRadarChart profiles={profiles} summary="Radar comparing Germany, United Kingdom." />)
    // jsdom doesn't compute a figure's name from its figcaption, so check the caption directly.
    expect(screen.getByRole('figure')).toContainElement(
      screen.getByText('Radar comparing Germany, United Kingdom.'),
    )
  })
})
