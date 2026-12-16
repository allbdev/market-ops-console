/** Tests for AssistantAnswer: which parts show in each state of an answer. */
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { dataset } from '#/test/dataset'
import { AssistantAnswer } from './assistant-answer'
import type { Answer } from './chat-reducer'

function renderAnswer(answer: Answer) {
  const onRetry = vi.fn()
  const user = userEvent.setup()
  render(
    <AssistantAnswer
      answer={answer}
      dataset={dataset}
      locale="en-US"
      onSelectCitation={vi.fn()}
      onRetry={onRetry}
    />,
  )
  return { onRetry, user }
}

describe('AssistantAnswer', () => {
  it('while streaming: busy, writing, no evidence yet', () => {
    renderAnswer({ status: 'streaming', text: 'Germany' })
    const article = screen.getByRole('article', { name: 'Assistant answer' })
    expect(article).toHaveAttribute('aria-busy', 'true')
    expect(within(article).getByText('Writing answer')).toBeInTheDocument()
    expect(screen.getByText(/appear when the answer is complete/)).toBeInTheDocument()
  })

  it('when done: confidence, evidence and the source data card', () => {
    renderAnswer({
      status: 'done',
      text: 'Germany fell.',
      kind: 'normal',
      confidence: 'high',
      citations: [{ marketId: 'de', period: '2026-03', label: 'Germany, March dip' }],
    })
    expect(screen.getByText('High confidence')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Germany, March dip/ })).toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Source data for this answer' })).toBeInTheDocument()
  })

  it('when stopped: the partial text, a note, and Ask again', async () => {
    const { onRetry, user } = renderAnswer({ status: 'stopped', text: 'Here is' })
    expect(screen.getByText('Here is…')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Ask again' }))
    expect(onRetry).toHaveBeenCalledOnce()
  })

  it('when abstaining: the quiet badge and what the data covers, no source data', () => {
    renderAnswer({ status: 'done', text: 'I can’t.', kind: 'abstain', confidence: 'low', citations: [] })
    expect(screen.getByText('Can’t answer from this data')).toBeInTheDocument()
    expect(screen.getByText('Data covers Jun 2024 to May 2026')).toBeInTheDocument()
    expect(screen.queryByRole('region', { name: 'Source data for this answer' })).not.toBeInTheDocument()
  })

  it('on error: the error state instead of an answer', () => {
    renderAnswer({ status: 'error', text: '', message: 'Timed out.' })
    expect(screen.getByRole('alert')).toBeInTheDocument()
    expect(screen.queryByRole('article')).not.toBeInTheDocument()
  })
})
