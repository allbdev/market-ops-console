/** Tests for AddMarketSelect: lists addable markets, adds one, and disables when full. */
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { AddMarketSelect } from './add-market-select'

const OPTIONS = [
  { marketId: 'es', name: 'Spain' },
  { marketId: 'jp', name: 'Japan' },
]

describe('AddMarketSelect', () => {
  it('offers the markets not yet compared and adds the one picked', async () => {
    const user = userEvent.setup()
    const onAdd = vi.fn()
    render(<AddMarketSelect options={OPTIONS} full={false} onAdd={onAdd} />)

    const select = screen.getByRole('combobox', { name: /Add market/ })
    expect(screen.getAllByRole('option').map((option) => option.textContent)).toEqual([
      'Choose…',
      'Spain',
      'Japan',
    ])
    await user.selectOptions(select, 'jp')
    expect(onAdd).toHaveBeenCalledWith('jp')
    expect(select).toHaveValue('')
  })

  it('is disabled when the comparison is full', () => {
    render(<AddMarketSelect options={OPTIONS} full onAdd={vi.fn()} />)
    expect(screen.getByRole('combobox', { name: /Add market/ })).toBeDisabled()
    expect(screen.getByRole('option', { name: 'Comparison full' })).toBeInTheDocument()
  })
})
