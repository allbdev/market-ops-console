/** Tests for ViewModeToggle: shows the mode and reports a new one. */
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { ViewModeToggle } from './view-mode-toggle'

describe('ViewModeToggle', () => {
  it('marks the current mode and reports a switch', async () => {
    const user = userEvent.setup()
    const onModeChange = vi.fn()
    render(<ViewModeToggle mode="executive" onModeChange={onModeChange} />)

    expect(screen.getByRole('radiogroup', { name: 'View mode' })).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: 'Executive' })).toBeChecked()
    await user.click(screen.getByRole('radio', { name: 'Analyst' }))
    expect(onModeChange).toHaveBeenCalledWith('analyst')
  })
})
