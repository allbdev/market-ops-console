/** Tests for HeatmapLegend: the growth bands and the two markers. */
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { HeatmapLegend } from './heatmap-legend'

describe('HeatmapLegend', () => {
  it('lists the six growth bands and explains the grey and outlined cells', () => {
    render(<HeatmapLegend />)
    expect(screen.getByRole('list', { name: 'Growth vs prior year colour bands' }).children).toHaveLength(6)
    expect(screen.getByText('No figure a year earlier')).toBeInTheDocument()
    expect(screen.getByText('Market and month in view')).toBeInTheDocument()
  })
})
