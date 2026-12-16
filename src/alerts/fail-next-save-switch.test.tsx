/** Tests for FailNextSaveSwitch: named, described, and reports toggles. */
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { FailNextSaveSwitch } from './fail-next-save-switch'

describe('FailNextSaveSwitch', () => {
  it('is a named switch that explains itself and reports a toggle', async () => {
    const user = userEvent.setup()
    const onCheckedChange = vi.fn()
    render(<FailNextSaveSwitch checked={false} onCheckedChange={onCheckedChange} />)
    const control = screen.getByRole('switch', { name: 'Demo: make the next save fail' })
    expect(control).toHaveAccessibleDescription(/answers 503 once/)
    await user.click(control)
    expect(onCheckedChange).toHaveBeenCalledWith(true)
  })
})
