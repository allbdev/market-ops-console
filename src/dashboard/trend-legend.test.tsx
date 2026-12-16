/** Tests for TrendLegend: names the three series, hidden from screen readers. */
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { TrendLegend } from './trend-legend'

describe('TrendLegend', () => {
  it('names the three series and stays out of the accessibility tree', () => {
    render(<TrendLegend />)
    const legend = screen.getByTestId('trend-legend')
    expect(legend).toHaveTextContent('Actual')
    expect(legend).toHaveTextContent('Forecast')
    expect(legend).toHaveTextContent('Prior year')
    expect(legend).toHaveAttribute('aria-hidden', 'true')
  })
})
