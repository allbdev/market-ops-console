/** Tests for Conversation: one list item per turn, and retry per turn. */
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { dataset } from '#/test/dataset'
import type { ChatTurn } from './chat-reducer'
import { Conversation } from './conversation'

const TURNS: Array<ChatTurn> = [
  {
    id: 'one',
    question: 'Why did Germany dip?',
    answer: { status: 'done', text: 'Germany fell.', kind: 'normal', confidence: 'high', citations: [] },
  },
  { id: 'two', question: 'force error', answer: { status: 'error', text: '', message: 'Timed out.' } },
]

describe('Conversation', () => {
  it('lists each question with its answer, oldest first', () => {
    render(
      <Conversation
        turns={TURNS}
        dataset={dataset}
        locale="en-US"
        onSelectCitation={vi.fn()}
        onRetry={vi.fn()}
      />,
    )
    const items = within(screen.getByRole('list', { name: 'Conversation' })).getAllByRole('listitem')
    expect(items).toHaveLength(2)
    expect(items[0]).toHaveTextContent('Why did Germany dip?')
    expect(items[0]).toHaveTextContent('Germany fell.')
  })

  it('retries the turn whose Try again was clicked', async () => {
    const user = userEvent.setup()
    const onRetry = vi.fn()
    render(
      <Conversation
        turns={TURNS}
        dataset={dataset}
        locale="en-US"
        onSelectCitation={vi.fn()}
        onRetry={onRetry}
      />,
    )
    await user.click(screen.getByRole('button', { name: 'Try again' }))
    expect(onRetry).toHaveBeenCalledWith('two')
  })
})
