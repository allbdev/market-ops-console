/** Tests for AnswerAnnouncer and announcementFor: what the live region says, and when. */
import { act, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ANNOUNCE_DELAY_MS, AnswerAnnouncer, announcementFor } from './answer-announcer'
import type { ChatTurn } from './chat-reducer'

const turn = (answer: ChatTurn['answer']): ChatTurn => ({ id: 'one', question: 'Q', answer })

describe('announcementFor', () => {
  it('stays silent with no turn, and while streaming', () => {
    expect(announcementFor(undefined)).toBe('')
    expect(announcementFor(turn({ status: 'streaming', text: 'Germ' }))).toBe('')
  })

  it('reads a finished answer with its confidence', () => {
    const done = turn({
      status: 'done',
      text: 'Germany fell.',
      kind: 'normal',
      confidence: 'medium',
      citations: [],
    })
    expect(announcementFor(done)).toBe('Answer complete. Medium confidence. Germany fell.')
  })

  it('says when the assistant abstained or stopped, and leaves failures to the error box', () => {
    const abstained = turn({ status: 'done', text: 'No.', kind: 'abstain', confidence: 'low', citations: [] })
    expect(announcementFor(abstained)).toContain('Can’t answer from this data')
    expect(announcementFor(turn({ status: 'stopped', text: 'x' }))).toBe(
      'Answer stopped. The partial answer is kept.',
    )
    // A failure is spoken by the error box itself (role="alert"); saying it here too doubled it.
    expect(announcementFor(turn({ status: 'error', text: '', message: 'm' }))).toBe('')
  })
})

describe('AnswerAnnouncer', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('is a polite, atomic, visually hidden status region', () => {
    render(<AnswerAnnouncer latestTurn={undefined} />)
    const region = screen.getByRole('status')
    expect(region).toHaveAttribute('aria-live', 'polite')
    expect(region).toHaveAttribute('aria-atomic', 'true')
    expect(region).toHaveClass('sr-only')
  })

  it('sets the message a moment after the answer ends, as a change of its own', () => {
    // Filled in the same render that rewrote the finished answer, the message was not spoken by
    // VoiceOver. Empty first, then the text after a short delay, is the pattern that is.
    const { rerender } = render(<AnswerAnnouncer latestTurn={turn({ status: 'streaming', text: 'x' })} />)
    rerender(<AnswerAnnouncer latestTurn={turn({ status: 'stopped', text: 'x' })} />)
    expect(screen.getByRole('status')).toHaveTextContent('')

    act(() => {
      vi.advanceTimersByTime(ANNOUNCE_DELAY_MS)
    })
    expect(screen.getByRole('status')).toHaveTextContent('Answer stopped. The partial answer is kept.')
  })
})
