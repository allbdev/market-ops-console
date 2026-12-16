/** Tests for MapMetricToggle: shows the metric and reports a new one. */
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { MapMetricToggle } from './map-metric-toggle'

describe('MapMetricToggle', () => {
  it('marks the current metric and reports a switch', async () => {
    const user = userEvent.setup()
    const onMetricChange = vi.fn()
    render(<MapMetricToggle metric="attainment" onMetricChange={onMetricChange} />)

    expect(screen.getByRole('radiogroup', { name: 'Colour map by' })).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: 'Attainment' })).toBeChecked()
    await user.click(screen.getByRole('radio', { name: 'Growth' }))
    expect(onMetricChange).toHaveBeenCalledWith('growth')
  })
})
