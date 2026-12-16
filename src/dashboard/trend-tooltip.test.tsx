/** Tests for TrendTooltip: shows the hovered month, and nothing when inactive or unknown. */
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { scopeTrend } from '#/domain/kpis'
import { dataset } from '#/test/dataset'
import { TrendTooltip } from './trend-tooltip'

const trend = scopeTrend(dataset, { level: 'market', marketId: 'de' })

describe('TrendTooltip', () => {
  it('shows the hovered month’s three figures', () => {
    render(<TrendTooltip active label="2026-03" trend={trend} locale="en-US" currency="USD" />)
    expect(screen.getByText('March 2026')).toBeInTheDocument()
    expect(screen.getByText(/^Actual \$1\.2M$/)).toBeInTheDocument()
    expect(screen.getByText(/^Forecast/)).toBeInTheDocument()
    expect(screen.getByText(/^Prior year/)).toBeInTheDocument()
  })

  it('renders nothing when not active', () => {
    const { container } = render(
      <TrendTooltip active={false} label="2026-03" trend={trend} locale="en-US" currency="USD" />,
    )
    expect(container).toBeEmptyDOMElement()
  })

  it('renders nothing for a label that isn’t a month in the trend', () => {
    const { container } = render(
      <TrendTooltip active label="not-a-month" trend={trend} locale="en-US" currency="USD" />,
    )
    expect(container).toBeEmptyDOMElement()
  })
})
