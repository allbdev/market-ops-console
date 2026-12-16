/** Tests for Toaster: a toast shows its message and runs its action. */
import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Toaster, toast } from './toaster'

describe('Toaster', () => {
  it('shows a toast and runs its action button', async () => {
    const user = userEvent.setup()
    const onRetry = vi.fn()
    render(<Toaster />)

    act(() => {
      toast('Couldn’t save the rule', { action: { label: 'Retry', onClick: onRetry } })
    })

    expect(await screen.findByText('Couldn’t save the rule')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Retry' }))
    expect(onRetry).toHaveBeenCalledOnce()
  })
})
