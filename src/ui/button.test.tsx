/** Tests for Button: defaults, variants, disabled, and rendering on a child element. */
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Button } from './button'

describe('Button', () => {
  it('is a plain button by default, so it never submits a form by accident', () => {
    render(<Button>Ask</Button>)
    expect(screen.getByRole('button', { name: 'Ask' })).toHaveAttribute('type', 'button')
  })

  it('calls onClick, and not when disabled', async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()
    const { rerender } = render(<Button onClick={onClick}>Ask</Button>)
    await user.click(screen.getByRole('button'))
    expect(onClick).toHaveBeenCalledOnce()

    rerender(
      <Button onClick={onClick} disabled>
        Ask
      </Button>,
    )
    await user.click(screen.getByRole('button'))
    expect(onClick).toHaveBeenCalledOnce()
  })

  it('applies the variant styles', () => {
    render(<Button variant="link">View as table</Button>)
    expect(screen.getByRole('button')).toHaveClass('text-action')
  })

  it('renders its styles on a link with asChild', () => {
    render(
      <Button asChild variant="outline">
        <a href="/?market=de">Germany</a>
      </Button>,
    )
    const link = screen.getByRole('link', { name: 'Germany' })
    expect(link).toHaveClass('border-line-strong')
    expect(link).not.toHaveAttribute('type')
  })
})
