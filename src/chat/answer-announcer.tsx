/**
 * AnswerAnnouncer: a visually hidden polite live region that tells screen-reader users how the
 * latest answer ended. It speaks once, when the answer is complete, never token by token:
 * announcing every token would make the stream unlistenable.
 */
import { useEffect, useState } from 'react'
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

/** How long after the answer ends the message is set, in milliseconds. */
export const ANNOUNCE_DELAY_MS = 150

/**
 * The live region for the latest turn (or nothing yet).
 *
 * The region is always on the page, and its text is set on its own, a moment after the answer
 * ends. Filled in the same render that rewrote the finished answer, VoiceOver did not speak it;
 * clearing first and setting the text after a short delay gives the screen reader one clean
 * change to read (the same approach React Aria's live announcer takes).
 */
export function AnswerAnnouncer({ latestTurn }: { latestTurn: ChatTurn | undefined }) {
  const announcement = announcementFor(latestTurn)
  // What the timer last released, and for which turn and message. The region shows it only while
  // both still match, so a new answer clears the region at once without a state reset, and the
  // same answer to a repeated question still waits for its own release.
  const key = `${latestTurn?.id ?? ''}|${announcement}`
  const [releasedKey, setReleasedKey] = useState('')
  const spoken = releasedKey === key ? announcement : ''

  useEffect(() => {
    if (announcement === '') return
    const timer = setTimeout(() => setReleasedKey(key), ANNOUNCE_DELAY_MS)
    return () => clearTimeout(timer)
  }, [announcement, key])

  return (
    <div role="status" aria-live="polite" aria-atomic="true" className="sr-only">
      {spoken}
    </div>
  )
}
