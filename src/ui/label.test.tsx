/** Tests for Label: it names its control and focuses it on click. */
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { Label } from './label'

describe('Label', () => {
  it('names the control it points at, and clicking it focuses that control', async () => {
    const user = userEvent.setup()
    render(
      <>
        <Label htmlFor="threshold">Threshold</Label>
        <input id="threshold" />
      </>,
    )
    const field = screen.getByRole('textbox', { name: 'Threshold' })
    await user.click(screen.getByText('Threshold'))
    expect(field).toHaveFocus()
  })
})
