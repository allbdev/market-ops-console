/** Tests for ChartCrashed: an alert with the table and retry actions. */
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { ChartCrashed } from './chart-crashed'

describe('ChartCrashed', () => {
  it('announces the crash and offers the table and a retry', async () => {
    const user = userEvent.setup()
    const onShowTable = vi.fn()
    const onRetry = vi.fn()
    render(<ChartCrashed onShowTable={onShowTable} onRetry={onRetry} />)

    expect(screen.getByRole('alert')).toHaveTextContent('This chart couldn’t be drawn.')
    await user.click(screen.getByRole('button', { name: 'Show the table' }))
    expect(onShowTable).toHaveBeenCalledOnce()
    await user.click(screen.getByRole('button', { name: 'Try the chart again' }))
    expect(onRetry).toHaveBeenCalledOnce()
  })
})
