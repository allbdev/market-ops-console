/** Tests for ScopeField: each choice starts empty, and the region select reports its pick. */
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { dataset } from '#/test/dataset'
import { ScopeField } from './scope-field'

describe('ScopeField', () => {
  it('starts a new choice empty', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<ScopeField dataset={dataset} value={{ kind: 'all' }} onChange={onChange} idPrefix="scope" />)

    await user.click(screen.getByRole('radio', { name: 'Pick markets' }))
    expect(onChange).toHaveBeenLastCalledWith({ kind: 'markets', marketIds: [] })
    await user.click(screen.getByRole('radio', { name: 'One region' }))
    expect(onChange).toHaveBeenLastCalledWith({ kind: 'region', regionId: '' })
  })

  it('shows the region select for a region and describes it with the error', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(
      <ScopeField
        dataset={dataset}
        value={{ kind: 'region', regionId: '' }}
        onChange={onChange}
        idPrefix="scope"
        error="Choose a region"
      />,
    )
    const select = screen.getByRole('combobox', { name: 'Region' })
    expect(select).toHaveAccessibleDescription('Choose a region')
    await user.selectOptions(select, 'latam')
    expect(onChange).toHaveBeenLastCalledWith({ kind: 'region', regionId: 'latam' })
  })

  it('shows the market picker for a list of markets', () => {
    render(
      <ScopeField
        dataset={dataset}
        value={{ kind: 'markets', marketIds: ['de'] }}
        onChange={vi.fn()}
        idPrefix="scope"
      />,
    )
    expect(screen.getByRole('checkbox', { name: 'Germany' })).toBeChecked()
  })
})
