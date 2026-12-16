/** Tests for FormErrorSummary: the count, the links, and focusing the field from a link. */
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { FormErrorSummary } from './form-error-summary'

describe('FormErrorSummary', () => {
  it('renders nothing without problems', () => {
    const { container } = render(<FormErrorSummary problems={[]} />)
    expect(container).toBeEmptyDOMElement()
  })

  it('counts the problems and focuses the field a link points at', async () => {
    const user = userEvent.setup()
    render(
      <>
        <FormErrorSummary
          problems={[
            { fieldId: 'name', message: 'Give the rule a name' },
            { fieldId: 'threshold', message: 'Enter a number' },
          ]}
        />
        <input id="name" aria-label="Name" />
        <input id="threshold" aria-label="Threshold" />
      </>,
    )
    // A labelled group, not a live alert: the form focuses it, and focus alone reads it once.
    // As an alert it was announced on appearing, on focus and on every update (three times).
    expect(screen.getByRole('group', { name: 'Fix 2 problems to save the rule' })).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    await user.click(screen.getByRole('link', { name: 'Enter a number' }))
    expect(screen.getByRole('textbox', { name: 'Threshold' })).toHaveFocus()
  })
})
