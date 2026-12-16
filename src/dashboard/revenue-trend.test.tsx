/** Tests for RevenueTrend: the card's title, anomaly notes, the table route, and the summary. */
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { scopeTrend } from '#/domain/kpis'
import { dataset } from '#/test/dataset'
import { drillActionSpies } from '#/test/drill-actions'
import { RevenueTrend, trendSummary } from './revenue-trend'

describe('RevenueTrend', () => {
  it('notes the anomalies in view, and selects a month from the table', async () => {
    const user = userEvent.setup()
    const actions = drillActionSpies()
    render(
      <RevenueTrend
        dataset={dataset}
        scope={{ level: 'market', marketId: 'de' }}
        period="2026-05"
        locale="en-US"
        actions={actions}
      />,
    )

    const card = screen.getByRole('region', { name: 'Germany revenue, Jun 2024 to May 2026' })
    expect(card).toHaveTextContent('Mar 2026, Germany: Revenue fell 27% versus the prior month.')

    await user.click(within(card).getByRole('button', { name: 'View as table' }))
    await user.click(within(card).getByRole('button', { name: 'Mar 2026' }))
    expect(actions.selectPeriod).toHaveBeenCalledWith('2026-03')
    expect(within(card).getByRole('button', { name: 'May 2026' })).toHaveAttribute('aria-current', 'date')
  })
})

describe('trendSummary', () => {
  it('describes the first and last month', () => {
    const summary = trendSummary(scopeTrend(dataset, { level: 'portfolio' }), 'Portfolio', 'en-US', 'USD')
    expect(summary).toMatch(/^Line chart of Portfolio revenue, from .+ in June 2024 to .+ in May 2026/)
  })

  it('says so when there is no data', () => {
    expect(trendSummary([], 'Germany', 'en-US', 'USD')).toBe('Germany revenue: no data.')
  })
})
