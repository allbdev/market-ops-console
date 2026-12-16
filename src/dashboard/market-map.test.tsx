/** Tests for MarketMap: the card's title, metric switch, drilling, and the table alternative. */
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import type { MapMetric } from '#/state/view-state'
import { NO_ALERTS } from '#/test/alert-rules'
import { dataset } from '#/test/dataset'
import { drillActionSpies } from '#/test/drill-actions'
import { MarketMap } from './market-map'

function renderMap(metric: MapMetric = 'attainment') {
  const actions = drillActionSpies()
  const onMetricChange = vi.fn()
  render(
    <MarketMap
      dataset={dataset}
      scope={{ level: 'portfolio' }}
      period="2026-05"
      metric={metric}
      alerts={NO_ALERTS}
      locale="en-US"
      actions={actions}
      onMetricChange={onMetricChange}
    />,
  )
  return { actions, onMetricChange }
}

describe('MarketMap', () => {
  it('titles the card by the metric', () => {
    renderMap('growth')
    expect(screen.getByRole('region', { name: /^Markets by growth/i })).toBeInTheDocument()
  })

  it('drills into a market from the map', async () => {
    const user = userEvent.setup()
    const { actions } = renderMap()
    // The map canvas is lazy-loaded, so wait for it.
    await user.click(await screen.findByRole('link', { name: /^Japan,/ }))
    expect(actions.drillTo).toHaveBeenCalledWith({ level: 'market', marketId: 'jp' })
  })

  it('switches the metric and offers the data as a table', async () => {
    const user = userEvent.setup()
    const { onMetricChange } = renderMap()
    await user.click(screen.getByRole('radio', { name: 'Growth' }))
    expect(onMetricChange).toHaveBeenCalledWith('growth')

    await user.click(screen.getByRole('button', { name: 'View as table' }))
    const table = screen.getByRole('table')
    expect(within(table).getAllByRole('row')).toHaveLength(14)
  })
})
