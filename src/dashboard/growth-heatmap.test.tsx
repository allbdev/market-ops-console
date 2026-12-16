/** Tests for GrowthHeatmap: grouping, labels, activation and keyboard navigation. */
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { dataset } from '#/test/dataset'
import { drillActionSpies } from '#/test/drill-actions'
import { GrowthHeatmap } from './growth-heatmap'

const GERMANY = { level: 'market', marketId: 'de' } as const

function renderHeatmap(
  scope: Parameters<typeof GrowthHeatmap>[0]['scope'] = { level: 'portfolio' },
  period = '2026-05',
) {
  const actions = drillActionSpies()
  render(<GrowthHeatmap dataset={dataset} scope={scope} period={period} locale="en-US" actions={actions} />)
  return actions
}

describe('GrowthHeatmap', () => {
  it('shows every market as a row, grouped under its region', () => {
    renderHeatmap()
    const table = screen.getByRole('table', { name: /Year-on-year revenue growth/ })
    const rowHeaders = within(table).getAllByRole('rowheader')
    const marketHeaders = rowHeaders.filter((header) => header.getAttribute('scope') === 'row')
    const regionHeaders = rowHeaders.filter((header) => header.getAttribute('scope') === 'rowgroup')
    expect(marketHeaders).toHaveLength(13)
    expect(regionHeaders.map((header) => header.textContent)).toEqual(
      dataset.regions.map((region) => region.name),
    )
  })

  it('labels each cell with the market, the month and the growth, and prints the bare number', () => {
    renderHeatmap()
    const germanyInMarch = screen.getByRole('button', {
      name: 'Germany, March 2026: -31% versus a year earlier',
    })
    // The "%" is in the legend and the spoken label; the cell drops it so 24 months fit.
    expect(germanyInMarch.textContent).toBe('-31')
  })

  it('shows the market and month of a cell when it is clicked', async () => {
    const user = userEvent.setup()
    const actions = renderHeatmap()
    await user.click(screen.getByRole('button', { name: /^Germany, March 2026/ }))
    expect(actions.showScopeAt).toHaveBeenCalledWith(GERMANY, '2026-03')
  })

  it('has one Tab stop, on the market and month in view', () => {
    renderHeatmap(GERMANY, '2026-03')
    const focusable = screen.getAllByRole('button').filter((button) => button.tabIndex === 0)
    expect(focusable).toHaveLength(1)
    expect(focusable[0]).toHaveAccessibleName(/^Germany, March 2026/)
    expect(focusable[0]).toHaveAttribute('aria-current', 'true')
  })

  it('moves focus with the arrow keys and activates with Enter', async () => {
    const user = userEvent.setup()
    const actions = renderHeatmap(GERMANY, '2026-03')
    await user.tab()
    expect(screen.getByRole('button', { name: /^Germany, March 2026/ })).toHaveFocus()

    await user.keyboard('{ArrowRight}')
    expect(screen.getByRole('button', { name: /^Germany, April 2026/ })).toHaveFocus()
    await user.keyboard('{ArrowDown}')
    expect(screen.getByRole('button', { name: /^United Kingdom, April 2026/ })).toHaveFocus()
    await user.keyboard('{Home}')
    expect(screen.getByRole('button', { name: /^United Kingdom, June 2024/ })).toHaveFocus()

    await user.keyboard('{Enter}')
    expect(actions.showScopeAt).toHaveBeenCalledWith({ level: 'market', marketId: 'gb' }, '2024-06')
  })
})
