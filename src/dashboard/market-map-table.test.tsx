/** Tests for MarketMapTable: a row per market, with drill links and status. */
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { NO_ALERTS, seedAlerts } from '#/test/alert-rules'
import { dataset } from '#/test/dataset'
import { drillActionSpies } from '#/test/drill-actions'
import { MarketMapTable } from './market-map-table'

describe('MarketMapTable', () => {
  it('lists every market with its region and status, each drilling in', async () => {
    const user = userEvent.setup()
    const actions = drillActionSpies()
    render(
      <MarketMapTable
        dataset={dataset}
        period="2026-05"
        alerts={NO_ALERTS}
        locale="en-US"
        actions={actions}
      />,
    )

    const table = screen.getByRole('table', { name: /^Every market/ })
    expect(within(table).getAllByRole('row')).toHaveLength(14)
    const germany = within(table).getByRole('row', { name: /Germany/ })
    expect(germany).toHaveTextContent('Europe')
    expect(germany).toHaveTextContent('92.2%')
    expect(germany).toHaveTextContent('Off track')

    await user.click(within(table).getByRole('link', { name: 'Germany' }))
    expect(actions.drillTo).toHaveBeenCalledWith({ level: 'market', marketId: 'de' })
  })

  it('marks markets that match an alert rule', () => {
    render(
      <MarketMapTable
        dataset={dataset}
        period="2026-05"
        alerts={seedAlerts()}
        locale="en-US"
        actions={drillActionSpies()}
      />,
    )
    expect(screen.getByRole('rowheader', { name: /^Spain/ })).toHaveTextContent(
      'Alert: matches Shrinking markets (critical)',
    )
  })
})
