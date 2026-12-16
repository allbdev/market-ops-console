/** Tests for ChatEmptyState: the introduction and the suggested question buttons. */
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { ChatEmptyState } from './chat-empty-state'
import { SUGGESTED_QUESTIONS } from './suggested-questions'

describe('ChatEmptyState', () => {
  it('offers every suggested question and sends the one clicked', async () => {
    const user = userEvent.setup()
    const onAsk = vi.fn()
    render(<ChatEmptyState onAsk={onAsk} />)

    expect(screen.getAllByRole('button')).toHaveLength(SUGGESTED_QUESTIONS.length)
    await user.click(screen.getByRole('button', { name: SUGGESTED_QUESTIONS[1] }))
    expect(onAsk).toHaveBeenCalledWith(SUGGESTED_QUESTIONS[1])
  })

  it('takes its own list of questions', () => {
    render(<ChatEmptyState onAsk={vi.fn()} questions={['Only this?']} />)
    expect(screen.getByRole('button', { name: 'Only this?' })).toBeInTheDocument()
  })
})
