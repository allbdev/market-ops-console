/** Tests for Input: typing, label association, the suffix and the invalid state. */
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { Input } from './input'
import { Label } from './label'

describe('Input', () => {
  it('is named by its label and takes typed text', async () => {
    const user = userEvent.setup()
    render(
      <>
        <Label htmlFor="rule-name">Rule name</Label>
        <Input id="rule-name" />
      </>,
    )
    await user.type(screen.getByRole('textbox', { name: 'Rule name' }), 'Shrinking markets')
    expect(screen.getByRole('textbox')).toHaveValue('Shrinking markets')
  })

  it('shows a decorative suffix inside the field', () => {
    render(<Input aria-label="Threshold, in percent" type="number" suffix="%" defaultValue={95} />)
    expect(screen.getByRole('spinbutton', { name: 'Threshold, in percent' })).toHaveValue(95)
    expect(screen.getByText('%')).toHaveAttribute('aria-hidden', 'true')
  })

  it('marks itself invalid from aria-invalid', () => {
    render(<Input aria-label="Rule name" aria-invalid />)
    const field = screen.getByRole('textbox')
    expect(field).toBeInvalid()
    expect(field).toHaveClass('aria-invalid:border-status-off')
  })
})
