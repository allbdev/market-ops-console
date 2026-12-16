/** Tests for Textarea: typing, and the invalid state. */
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { Textarea } from './textarea'

describe('Textarea', () => {
  it('takes typed text', async () => {
    const user = userEvent.setup()
    render(<Textarea aria-label="Ask about the data" />)
    await user.type(screen.getByRole('textbox', { name: 'Ask about the data' }), 'Why did Germany dip?')
    expect(screen.getByRole('textbox')).toHaveValue('Why did Germany dip?')
  })

  it('shows the invalid state from aria-invalid', () => {
    render(<Textarea aria-label="Ask about the data" aria-invalid />)
    expect(screen.getByRole('textbox')).toBeInvalid()
  })
})
