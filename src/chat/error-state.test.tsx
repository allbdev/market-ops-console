/** Tests for ErrorState: the alert, what was generated, the details, and Try again. */
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { ErrorState } from './error-state'

describe('ErrorState', () => {
  it('alerts, says nothing was generated, and keeps the detail behind a toggle', async () => {
    const user = userEvent.setup()
    const onRetry = vi.fn()
    render(<ErrorState message="The model service timed out." hadPartialAnswer={false} onRetry={onRetry} />)

    expect(screen.getByRole('alert')).toHaveTextContent('The assistant couldn’t answer')
    expect(screen.getByText(/Nothing was generated/)).toBeInTheDocument()
    expect(screen.getByText('The model service timed out.')).not.toBeVisible()
    await user.click(screen.getByText('Technical details'))
    expect(screen.getByText('The model service timed out.')).toBeVisible()

    await user.click(screen.getByRole('button', { name: 'Try again' }))
    expect(onRetry).toHaveBeenCalledOnce()
  })

  it('explains why a partial answer was set aside', () => {
    render(<ErrorState message="Cut off." hadPartialAnswer onRetry={vi.fn()} />)
    expect(screen.getByText(/stopped partway, so it was set aside/)).toBeInTheDocument()
  })
})
