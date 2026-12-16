/** Tests for PeriodSelect: newest month first, the latest marked, and a choice reported. */
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { dataset } from '#/test/dataset'
import { PeriodSelect } from './period-select'

describe('PeriodSelect', () => {
  it('lists the months newest first and reports the chosen one', async () => {
    const user = userEvent.setup()
    const onSelectPeriod = vi.fn()
    render(<PeriodSelect dataset={dataset} period="2026-05" locale="en-US" onSelectPeriod={onSelectPeriod} />)

    const select = screen.getByRole('combobox', { name: 'Period' })
    expect(select).toHaveValue('2026-05')
    const options = screen.getAllByRole('option')
    expect(options).toHaveLength(dataset.meta.periods.length)
    expect(options[0]).toHaveTextContent('May 2026 (latest)')

    await user.selectOptions(select, '2026-03')
    expect(onSelectPeriod).toHaveBeenCalledWith('2026-03')
  })
})
