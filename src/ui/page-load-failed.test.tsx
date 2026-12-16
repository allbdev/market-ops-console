/** Tests for PageLoadFailed: names what failed, is a page heading and alert, and retries. */
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { PageLoadFailed } from './page-load-failed'

describe('PageLoadFailed', () => {
  it('says what failed and calls onRetry from Try again', async () => {
    const onRetry = vi.fn()
    render(<PageLoadFailed what="the market data" onRetry={onRetry} />)
    expect(screen.getByRole('alert')).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { level: 1, name: 'Couldn’t load the market data' }),
    ).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }))
    expect(onRetry).toHaveBeenCalledTimes(1)
  })
})
