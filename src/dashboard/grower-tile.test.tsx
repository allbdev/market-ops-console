/** Tests for GrowerTile: the strongest grower as a link, the strongest product, and a product's change. */
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import type { Period } from '#/contract/period'
import type { Scope } from '#/domain/scope'
import { dataset } from '#/test/dataset'
import { drillActionSpies } from '#/test/drill-actions'
import { GrowerTile } from './grower-tile'

function renderTile(scope: Scope, period: Period = '2026-05') {
  const actions = drillActionSpies()
  render(
    <dl aria-label="Tile">
      <GrowerTile dataset={dataset} scope={scope} period={period} locale="en-US" actions={actions} />
    </dl>,
  )
  return { tile: screen.getByLabelText('Tile'), actions }
}

describe('GrowerTile', () => {
  it('names the strongest grower at the portfolio, as a drill link', async () => {
    const user = userEvent.setup()
    const { tile, actions } = renderTile({ level: 'portfolio' })
    expect(tile).toHaveTextContent('Strongest grower')
    const link = screen.getByRole('link', { name: 'China' })
    expect(link).toHaveAttribute('href', '/?market=cn')
    await user.click(link)
    expect(actions.drillTo).toHaveBeenCalledWith({ level: 'market', marketId: 'cn' })
  })

  it('names the strongest product at a market', () => {
    expect(renderTile({ level: 'market', marketId: 'de' }, '2026-03').tile).toHaveTextContent(
      'Strongest product',
    )
  })

  it('shows the month-on-month change for a product', () => {
    const { tile } = renderTile({ level: 'product', marketId: 'de', productId: 'veltrix' })
    expect(tile).toHaveTextContent('Change vs previous month')
    expect(tile).toHaveTextContent('Against Apr 2026')
  })
})
