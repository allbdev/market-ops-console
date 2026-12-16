/** Tests for MarketPicker: grouped by region, ticking and unticking report the new list. */
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { dataset } from '#/test/dataset'
import { firstMarketCheckboxId, MarketPicker } from './market-picker'

describe('MarketPicker', () => {
  it('offers every market and reports ticks and unticks', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<MarketPicker dataset={dataset} value={['de']} onChange={onChange} idPrefix="market" />)

    expect(screen.getAllByRole('checkbox')).toHaveLength(dataset.markets.length)
    expect(screen.getByRole('checkbox', { name: 'Germany' })).toBeChecked()
    await user.click(screen.getByRole('checkbox', { name: 'Italy' }))
    expect(onChange).toHaveBeenLastCalledWith(['de', 'it'])
    await user.click(screen.getByRole('checkbox', { name: 'Germany' }))
    expect(onChange).toHaveBeenLastCalledWith([])
  })

  it('is described by its error and points the summary at the first box', () => {
    render(
      <>
        <MarketPicker
          dataset={dataset}
          value={[]}
          onChange={vi.fn()}
          idPrefix="market"
          errorId="markets-error"
        />
        <p id="markets-error">Choose at least one market</p>
      </>,
    )
    expect(screen.getByRole('group', { name: 'Markets' })).toHaveAccessibleDescription(
      'Choose at least one market',
    )
    expect(document.getElementById(firstMarketCheckboxId(dataset, 'market'))).toBe(
      screen.getAllByRole('checkbox')[0],
    )
  })
})
