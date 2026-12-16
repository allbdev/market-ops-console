/** Tests for RadioGroup: one chosen option, labels, and keyboard selection. */
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Label } from './label'
import { RadioGroup, RadioGroupItem } from './radio-group'

function renderSeverity(onValueChange = vi.fn()) {
  render(
    <RadioGroup aria-label="Severity" defaultValue="warning" onValueChange={onValueChange}>
      {['info', 'warning', 'critical'].map((value) => (
        <div key={value} className="flex items-center gap-2">
          <RadioGroupItem id={`severity-${value}`} value={value} />
          <Label htmlFor={`severity-${value}`}>{value}</Label>
        </div>
      ))}
    </RadioGroup>,
  )
  return onValueChange
}

describe('RadioGroup', () => {
  it('is a named group with the default option chosen', () => {
    renderSeverity()
    expect(screen.getByRole('radiogroup', { name: 'Severity' })).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: 'warning' })).toBeChecked()
    expect(screen.getByRole('radio', { name: 'info' })).not.toBeChecked()
  })

  it('chooses an option when its label is clicked', async () => {
    const user = userEvent.setup()
    const onValueChange = renderSeverity()
    await user.click(screen.getByText('critical'))
    expect(onValueChange).toHaveBeenCalledWith('critical')
  })

  it('is one Tab stop, with the arrow keys moving between options', async () => {
    const user = userEvent.setup()
    renderSeverity()
    await user.tab()
    expect(screen.getByRole('radio', { name: 'warning' })).toHaveFocus()
    // jsdom moves focus but doesn't fire Radix's select-on-focus; the story checks it in Chromium.
    await user.keyboard('{ArrowDown}')
    expect(screen.getByRole('radio', { name: 'critical' })).toHaveFocus()
  })
})
