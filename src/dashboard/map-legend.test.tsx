/** Tests for MapLegend: the bands of each metric, the status key, and the share note. */
import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { MAP_SCALES } from './map-scale'
import { MapLegend } from './map-legend'

describe('MapLegend', () => {
  it('lists the metric’s colour bands and the status shapes', () => {
    render(<MapLegend metric="attainment" />)
    const bands = screen.getByRole('list', { name: `${MAP_SCALES.attainment.title} colour bands` })
    expect(within(bands).getAllByRole('listitem')).toHaveLength(MAP_SCALES.attainment.labels.length)
    expect(screen.getByText('At risk')).toBeInTheDocument()
    expect(screen.getByText('Off track')).toBeInTheDocument()
    expect(screen.queryByText(/doesn’t change with the period/)).not.toBeInTheDocument()
  })

  it('notes that share doesn’t move with the period', () => {
    render(<MapLegend metric="share" />)
    expect(screen.getByText(/doesn’t change with the period/)).toBeInTheDocument()
  })
})
