/** Tests for AnswerAnnouncer and announcementFor: what the live region says, and when. */
import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { AnswerAnnouncer, announcementFor } from './answer-announcer'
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
  it('is a polite, visually hidden live region', () => {
    const { container } = render(<AnswerAnnouncer latestTurn={turn({ status: 'stopped', text: 'x' })} />)
    const region = container.querySelector('[aria-live="polite"]')
    expect(region).toHaveClass('sr-only')
    expect(region).toHaveTextContent('Answer stopped.')
  })
})
