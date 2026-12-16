/** Tests for Breadcrumb: links above the current step, the current step marked. */
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { dataset } from '#/test/dataset'
import { drillActionSpies } from '#/test/drill-actions'
import { Breadcrumb } from './breadcrumb'

describe('Breadcrumb', () => {
  it('links every step above the current one, and marks the current step', async () => {
    const user = userEvent.setup()
    const actions = drillActionSpies()
    render(
      <Breadcrumb
        dataset={dataset}
        scope={{ level: 'product', marketId: 'de', productId: 'veltrix' }}
        actions={actions}
      />,
    )

    const nav = screen.getByRole('navigation', { name: 'Drill path' })
    expect(
      within(nav)
        .getAllByRole('link')
        .map((link) => link.textContent),
    ).toEqual(['Portfolio', 'Europe', 'Germany'])
    expect(within(nav).getByText('Veltrix')).toHaveAttribute('aria-current', 'page')

    await user.click(within(nav).getByRole('link', { name: 'Europe' }))
    expect(actions.drillTo).toHaveBeenCalledWith({ level: 'region', regionId: 'eu' })
  })

  it('shows only the current step at the portfolio', () => {
    render(<Breadcrumb dataset={dataset} scope={{ level: 'portfolio' }} actions={drillActionSpies()} />)
    const nav = screen.getByRole('navigation', { name: 'Drill path' })
    expect(within(nav).queryAllByRole('link')).toHaveLength(0)
    expect(within(nav).getByText('Portfolio')).toHaveAttribute('aria-current', 'page')
  })
})
