/** Tests for SectionCrashed: names the section and offers a reload. */
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { SectionCrashed } from './section-crashed'

describe('SectionCrashed', () => {
  it('names the crashed section and reloads it on request', async () => {
    const user = userEvent.setup()
    const onRetry = vi.fn()
    render(<SectionCrashed name="assistant" onRetry={onRetry} />)

    expect(screen.getByRole('alert')).toHaveTextContent('The assistant stopped working.')
    await user.click(screen.getByRole('button', { name: 'Reload the assistant' }))
    expect(onRetry).toHaveBeenCalledOnce()
  })
})
