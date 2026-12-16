/**
 * Tests for MarketsTable: every market, the default worst-first order, sorting, drilling and
 * alert markers.
 */
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import type { MarketAlert } from '#/domain/alerts'
import { NO_ALERTS, seedAlerts } from '#/test/alert-rules'
import { drillActionSpies } from '#/test/drill-actions'
import { dataset } from '#/test/dataset'
import { MarketsTable } from './markets-table'

function renderTable(
  actions = drillActionSpies(),
  alerts: ReadonlyMap<string, ReadonlyArray<MarketAlert>> = NO_ALERTS,
) {
  render(<MarketsTable dataset={dataset} period="2026-05" alerts={alerts} locale="en-US" actions={actions} />)
  return actions
}

function marketOrder(): Array<string> {
  return screen.getAllByRole('rowheader').map((cell) => cell.textContent)
}

function header(name: RegExp) {
  return screen.getByRole('columnheader', { name })
}

describe('MarketsTable', () => {
  it('lists every market, lowest forecast attainment first', () => {
    renderTable()
    expect(screen.getByRole('region', { name: 'All markets, May 2026' })).toBeInTheDocument()
    expect(marketOrder()).toHaveLength(13)
    expect(marketOrder()[0]).toBe('Germany')
    expect(header(/^Attainment/)).toHaveAttribute('aria-sort', 'ascending')
    expect(header(/Revenue/)).toHaveAttribute('aria-sort', 'none')
    expect(screen.getByText(/Sorted by attainment, lowest first/)).toBeInTheDocument()
  })

  it('sorts by revenue, highest first, then flips on a second click', async () => {
    const user = userEvent.setup()
    renderTable()
    const revenueButton = within(header(/^Revenue/)).getByRole('button')

    await user.click(revenueButton)
    expect(header(/^Revenue/)).toHaveAttribute('aria-sort', 'descending')
    expect(header(/^Attainment/)).toHaveAttribute('aria-sort', 'none')
    expect(marketOrder()[0]).toBe('China')

    await user.click(revenueButton)
    expect(header(/^Revenue/)).toHaveAttribute('aria-sort', 'ascending')
    expect(marketOrder()[0]).toBe('Spain')
  })

  it('sorts status by severity: on track first, then off track first', async () => {
    const user = userEvent.setup()
    renderTable()
    const statusButton = within(header(/Status/)).getByRole('button')

    await user.click(statusButton)
    expect(header(/Status/)).toHaveAttribute('aria-sort', 'descending')
    expect(screen.getAllByRole('row')[1]).toHaveTextContent('On track')

    await user.click(statusButton)
    expect(header(/Status/)).toHaveAttribute('aria-sort', 'ascending')
    expect(marketOrder().slice(0, 2).sort()).toEqual(['Germany', 'Spain'])
  })

  it('links each market name and drills in on click', async () => {
    const user = userEvent.setup()
    const actions = renderTable()
    const germany = screen.getByRole('link', { name: 'Germany' })
    expect(germany).toHaveAttribute('href', '/?market=de')
    await user.click(germany)
    expect(actions.drillTo).toHaveBeenCalledWith({ level: 'market', marketId: 'de' })
  })

  it('describes each sparkline for screen readers', () => {
    renderTable()
    const germanyRow = screen.getByRole('row', { name: /^Germany/ })
    expect(
      within(germanyRow).getByText(/^Revenue from \$\S+ in Jun 2025 to \$1\.7M in May 2026$/),
    ).toBeInTheDocument()
  })

  it('marks markets that match an alert rule, naming the rules for screen readers', () => {
    renderTable(drillActionSpies(), seedAlerts())
    const germany = screen.getByRole('rowheader', { name: /^Germany/ })
    expect(germany).toHaveTextContent(
      '2 alerts: matches Shrinking markets (critical), Attainment below 95% (warning)',
    )
    expect(screen.getByRole('rowheader', { name: /^China/ })).not.toHaveTextContent('Alert')
  })
})
