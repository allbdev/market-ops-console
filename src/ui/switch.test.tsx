/** Tests for Switch: off by default, toggled by click and by Space. */
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Label } from './label'
import { Switch } from './switch'

function renderSwitch(onCheckedChange = vi.fn()) {
  render(
    <>
      <Switch id="fail-next-save" onCheckedChange={onCheckedChange} />
      <Label htmlFor="fail-next-save">Make the next save fail</Label>
    </>,
  )
  return onCheckedChange
}

describe('Switch', () => {
  it('is a named switch, off by default', () => {
    renderSwitch()
    expect(screen.getByRole('switch', { name: 'Make the next save fail' })).not.toBeChecked()
  })

  it('turns on when clicked, and off again with Space', async () => {
    const user = userEvent.setup()
    const onCheckedChange = renderSwitch()
    const toggle = screen.getByRole('switch')
    await user.click(toggle)
    expect(toggle).toBeChecked()
    expect(onCheckedChange).toHaveBeenLastCalledWith(true)
    await user.keyboard(' ')
    expect(toggle).not.toBeChecked()
  })
})
