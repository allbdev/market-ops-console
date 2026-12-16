/** Tests for Checkbox: named by its label, toggled by click and by Space. */
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Checkbox } from './checkbox'
import { Label } from './label'

describe('Checkbox', () => {
  it('is named by its label and reports each toggle', async () => {
    const user = userEvent.setup()
    const onCheckedChange = vi.fn()
    render(
      <>
        <Checkbox id="germany" onCheckedChange={onCheckedChange} />
        <Label htmlFor="germany">Germany</Label>
      </>,
    )
    const checkbox = screen.getByRole('checkbox', { name: 'Germany' })
    await user.click(screen.getByText('Germany'))
    expect(onCheckedChange).toHaveBeenLastCalledWith(true)
    checkbox.focus()
    await user.keyboard(' ')
    expect(onCheckedChange).toHaveBeenLastCalledWith(false)
  })

  it('shows the checked state to assistive technology', () => {
    render(<Checkbox aria-label="Italy" checked />)
    expect(screen.getByRole('checkbox', { name: 'Italy' })).toBeChecked()
  })
})
