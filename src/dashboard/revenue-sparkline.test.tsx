/** Tests for RevenueSparkline: a decorative line with a screen-reader summary. */
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { revenueWindow } from '#/domain/market-rows'
import { dataset } from '#/test/dataset'
import { RevenueSparkline } from './revenue-sparkline'

describe('RevenueSparkline', () => {
  it('hides the line and describes the first and last month', () => {
    const { container } = render(
      <RevenueSparkline points={revenueWindow(dataset, 'de', '2026-05')} locale="en-US" currency="USD" />,
    )
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
    expect(container.querySelector('polyline')?.getAttribute('points')?.split(' ')).toHaveLength(12)
    expect(screen.getByText(/^Revenue from \$1\.9M in Jun 2025 to \$1\.7M in May 2026$/)).toBeInTheDocument()
  })

  it('draws a flat line in the middle when revenue never changes', () => {
    const { container } = render(
      <RevenueSparkline
        points={[
          { period: '2026-04', revenue: 100 },
          { period: '2026-05', revenue: 100 },
        ]}
        locale="en-US"
        currency="USD"
        height={20}
      />,
    )
    expect(container.querySelector('polyline')).toHaveAttribute('points', '2,10 94,10')
  })

  it('renders nothing without data', () => {
    const { container } = render(<RevenueSparkline points={[]} locale="en-US" currency="USD" />)
    expect(container).toBeEmptyDOMElement()
  })
})
