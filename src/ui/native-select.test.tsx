/** Tests for NativeSelect: labelled, controlled, and reporting changes. */
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { NativeSelect, NativeSelectOption } from './native-select'

describe('NativeSelect', () => {
  it('is labelled, shows the chosen option and reports a new one', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(
      <NativeSelect label="Period" value="2026-05" onChange={(event) => onChange(event.target.value)}>
        <NativeSelectOption value="2026-05">May 2026</NativeSelectOption>
        <NativeSelectOption value="2026-04">April 2026</NativeSelectOption>
      </NativeSelect>,
    )

    const select = screen.getByRole('combobox', { name: 'Period' })
    expect(select).toHaveValue('2026-05')
    await user.selectOptions(select, '2026-04')
    expect(onChange).toHaveBeenCalledWith('2026-04')
  })
})
