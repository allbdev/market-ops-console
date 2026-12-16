/** Tests for AnswerText: plain text, the streaming caret, and the stopped ellipsis. */
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { AnswerText } from './answer-text'

describe('AnswerText', () => {
  it('renders markup in the text as plain text, never as HTML', () => {
    const { container } = render(<AnswerText text="<b>bold</b>" streaming={false} truncated={false} />)
    expect(screen.getByText('<b>bold</b>')).toBeInTheDocument()
    expect(container.querySelector('b')).toBeNull()
  })

  it('shows a hidden caret only while streaming', () => {
    const { rerender } = render(<AnswerText text="Germany" streaming truncated={false} />)
    expect(screen.getByTestId('streaming-caret')).toHaveAttribute('aria-hidden', 'true')
    rerender(<AnswerText text="Germany fell." streaming={false} truncated={false} />)
    expect(screen.queryByTestId('streaming-caret')).not.toBeInTheDocument()
  })

  it('ends a stopped answer with an ellipsis', () => {
    render(<AnswerText text="Here is the portfolio" streaming={false} truncated />)
    expect(screen.getByText('Here is the portfolio…')).toBeInTheDocument()
  })
})
