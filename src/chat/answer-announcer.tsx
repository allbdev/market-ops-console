/**
 * AnswerAnnouncer: a visually hidden polite live region that tells screen-reader users how the
 * latest answer ended. It speaks once, when the answer is complete, never token by token:
 * announcing every token would make the stream unlistenable.
 */
import { answerStatusLabel } from './answer-status-badge'
import type { ChatTurn } from './chat-reducer'

/**
 * What the live region says about a turn. Empty while the answer is still streaming, and for a
 * failure, which the error box announces itself (`role="alert"`): saying it here too doubled it.
 */
export function announcementFor(turn: ChatTurn | undefined): string {
  if (!turn) return ''
  const { answer } = turn
  switch (answer.status) {
    case 'streaming':
      return ''
    case 'stopped':
      return 'Answer stopped. The partial answer is kept.'
    case 'error':
      return ''
    case 'done': {
      const label = answerStatusLabel(answer.kind === 'abstain' ? 'abstain' : answer.confidence)
      return `Answer complete. ${label}. ${answer.text}`
    }
  }
}

/** The live region for the latest turn (or nothing yet). */
export function AnswerAnnouncer({ latestTurn }: { latestTurn: ChatTurn | undefined }) {
  return (
    <div aria-live="polite" className="sr-only">
      {announcementFor(latestTurn)}
    </div>
  )
}
