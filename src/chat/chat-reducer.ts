/**
 * The chat session as a reducer: a list of turns (a question and its answer) and the events
 * that move an answer through its states.
 *
 *   streaming ──token──▶ streaming
 *   streaming ──completed──▶ done        (normal, low confidence or abstain)
 *   streaming ──failed──▶ error
 *   streaming ──stopped──▶ stopped       (the text received so far is kept)
 *   error | stopped ──retried──▶ streaming (same turn, text cleared)
 *
 * Pure, so every transition is unit tested without React. Events for an answer that is no
 * longer streaming are ignored: a late token after the user pressed Stop must not change a
 * stopped answer.
 */
import type { ChatContext, Citation, Confidence } from '#/contract/chat'

/** A finished answer's kind. The contract's `error` kind is turned into the `error` status. */
export type CompletedKind = 'normal' | 'low_confidence' | 'abstain'

export type Answer =
  | { status: 'streaming'; text: string }
  | { status: 'done'; text: string; kind: CompletedKind; confidence: Confidence; citations: Array<Citation> }
  | { status: 'stopped'; text: string }
  | { status: 'error'; text: string; message: string }

/** The dashboard view a question was asked about: sent with it, and shown under it. */
export interface AskedAbout {
  context: ChatContext
  /** How the view reads on screen, e.g. "Germany, May 2026". */
  label: string
}

export interface ChatTurn {
  id: string
  question: string
  /**
   * The view on screen when the question was asked. Kept with the turn so an older answer
   * still says what it was about after the user drills elsewhere, and Retry asks about the same
   * view. Missing when the panel had no view to send.
   */
  askedAbout?: AskedAbout
  answer: Answer
}

export type ChatAction =
  | { type: 'asked'; id: string; question: string; askedAbout?: AskedAbout }
  | { type: 'token'; id: string; value: string }
  | { type: 'completed'; id: string; kind: CompletedKind; confidence: Confidence; citations: Array<Citation> }
  | { type: 'failed'; id: string; message: string }
  | { type: 'stopped' }
  | { type: 'retried'; id: string }

/** Applies `update` to the streaming answer of turn `id`, and leaves every other turn alone. */
function updateStreamingAnswer(
  turns: Array<ChatTurn>,
  id: string,
  update: (answer: Extract<Answer, { status: 'streaming' }>) => Answer,
): Array<ChatTurn> {
  return turns.map((turn) =>
    turn.id === id && turn.answer.status === 'streaming' ? { ...turn, answer: update(turn.answer) } : turn,
  )
}

export function chatReducer(turns: Array<ChatTurn>, action: ChatAction): Array<ChatTurn> {
  switch (action.type) {
    case 'asked':
      return [
        ...turns,
        {
          id: action.id,
          question: action.question,
          askedAbout: action.askedAbout,
          answer: { status: 'streaming', text: '' },
        },
      ]

    case 'token':
      return updateStreamingAnswer(turns, action.id, (answer) => ({
        ...answer,
        text: answer.text + action.value,
      }))

    case 'completed':
      return updateStreamingAnswer(turns, action.id, (answer) => ({
        status: 'done',
        text: answer.text,
        kind: action.kind,
        confidence: action.confidence,
        citations: action.citations,
      }))

    case 'failed':
      return updateStreamingAnswer(turns, action.id, (answer) => ({
        status: 'error',
        text: answer.text,
        message: action.message,
      }))

    case 'stopped':
      // Only one answer streams at a time, so "stop" needs no id.
      return turns.map((turn) =>
        turn.answer.status === 'streaming'
          ? { ...turn, answer: { status: 'stopped', text: turn.answer.text } }
          : turn,
      )

    case 'retried':
      return turns.map((turn) =>
        turn.id === action.id && (turn.answer.status === 'error' || turn.answer.status === 'stopped')
          ? { ...turn, answer: { status: 'streaming', text: '' } }
          : turn,
      )
  }
}

/** True while any answer is still streaming. */
export function isStreaming(turns: ReadonlyArray<ChatTurn>): boolean {
  return turns.some((turn) => turn.answer.status === 'streaming')
}
