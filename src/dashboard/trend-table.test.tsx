/** Tests for TrendTable: a row per month, the month in view marked, and a month selected. */
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { scopeTrend } from '#/domain/kpis'
import { dataset } from '#/test/dataset'
import { TrendTable } from './trend-table'

const trend = scopeTrend(dataset, { level: 'market', marketId: 'de' })

describe('TrendTable', () => {
  it('lists every month and marks the month in view', () => {
    render(
      <TrendTable trend={trend} period="2026-05" locale="en-US" currency="USD" onSelectPeriod={vi.fn()} />,
    )
    const table = screen.getByRole('table', { name: /^Revenue by month/ })
    expect(within(table).getAllByRole('row')).toHaveLength(trend.length + 1)
    expect(within(table).getByRole('button', { name: 'May 2026' })).toHaveAttribute('aria-current', 'date')
    expect(within(table).getByRole('button', { name: 'Mar 2026' })).not.toHaveAttribute('aria-current')
  })

  it('selects a month', async () => {
    const user = userEvent.setup()
    const onSelectPeriod = vi.fn()
    render(
      <TrendTable
        trend={trend}
        period="2026-05"
        locale="en-US"
        currency="USD"
        onSelectPeriod={onSelectPeriod}
      />,
    )
    await user.click(screen.getByRole('button', { name: 'Mar 2026' }))
    expect(onSelectPeriod).toHaveBeenCalledWith('2026-03')
  })
})
