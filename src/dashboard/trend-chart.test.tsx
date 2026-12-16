/**
 * Tests for TrendChart: the figure and its screen-reader summary. jsdom has no layout, so
 * Recharts draws no lines here; the drawing and clicking a month are covered by the stories
 * (in a real browser) and the end-to-end tests.
 */
import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { scopeTrend } from '#/domain/kpis'
import { dataset } from '#/test/dataset'
import { TrendChart } from './trend-chart'

describe('TrendChart', () => {
  it('is a figure captioned by its summary', () => {
    render(
      <TrendChart
        trend={scopeTrend(dataset, { level: 'market', marketId: 'de' })}
        period="2026-03"
        locale="en-US"
        currency="USD"
        anomalyPeriods={new Set(['2026-03'])}
        summary="Line chart of Germany revenue."
        onSelectPeriod={vi.fn()}
      />,
    )
    // jsdom doesn't compute a figure's name from its figcaption, so check the caption directly.
    expect(screen.getByRole('figure')).toContainElement(screen.getByText('Line chart of Germany revenue.'))
  })
})
