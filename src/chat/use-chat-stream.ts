/**
 * `useChatStream`: runs the chat session. Sends questions through a transport, feeds the
 * streamed events into the chat reducer, and handles Stop and Retry.
 *
 * The session is ephemeral UI state (it doesn't belong in the URL or a server cache), so it is
 * a reducer inside the component tree. One answer streams at a time.
 */
import { useCallback, useEffect, useReducer, useRef } from 'react'
import { chatReducer, isStreaming } from './chat-reducer'
import type { AskedAbout, ChatTurn } from './chat-reducer'
import { ChatRequestError, streamChat } from './chat-client'
import type { ChatTransport } from './chat-client'
import { reportError } from '#/observability/report-error'

/** Shown when the request itself fails (network down) rather than the assistant reporting an error. */
export const CONNECTION_FAILED_MESSAGE = 'Could not reach the assistant. Check your connection and try again.'
/** Shown when the stream ends without the final event, so the answer may be incomplete. */
export const CUT_OFF_MESSAGE = 'The answer was cut off before it finished.'

export interface ChatStream {
  turns: Array<ChatTurn>
  /** True while an answer is streaming. Ask is disabled and Stop is available. */
  streaming: boolean
  /** Sends a question, with the view it is about (sent to the assistant and shown under it). */
  ask: (question: string, askedAbout?: AskedAbout) => void
  /** Stops the streaming answer and keeps the text received so far. */
  stop: () => void
  /** Sends a failed or stopped turn's question again, in place. */
  retry: (turnId: string) => void
}

/**
 * @param transport How questions are sent. Defaults to the real `/api/chat` stream; tests and
 *   stories pass a scripted one.
 */
export function useChatStream(transport: ChatTransport = streamChat): ChatStream {
  const [turns, dispatch] = useReducer(chatReducer, [])
  const controllerRef = useRef<AbortController | null>(null)
  const nextTurnNumber = useRef(1)

  const runTurn = useCallback(
    async (id: string, question: string, askedAbout: AskedAbout | undefined) => {
      const controller = new AbortController()
      controllerRef.current = controller
      let finished = false

      try {
        for await (const event of transport(question, controller.signal, askedAbout?.context)) {
          if (event.type === 'token') {
            dispatch({ type: 'token', id, value: event.value })
          } else if (event.type === 'error' || event.kind === 'error') {
            const message = event.type === 'error' ? event.message : CUT_OFF_MESSAGE
            reportError(new Error(message), { feature: 'chat', failure: 'stream-error' })
            dispatch({ type: 'failed', id, message })
            finished = true
            // A final event ends the answer: stop reading, which also releases the connection.
            break
          } else {
            dispatch({
              type: 'completed',
              id,
              kind: event.kind,
              confidence: event.confidence,
              citations: event.citations,
            })
            finished = true
            break
          }
        }
        if (!finished && !controller.signal.aborted) {
          reportError(new Error(CUT_OFF_MESSAGE), { feature: 'chat', failure: 'cut-off' })
          dispatch({ type: 'failed', id, message: CUT_OFF_MESSAGE })
        }
      } catch (error) {
        // An abort is the user pressing Stop; the reducer already recorded it.
        if (controller.signal.aborted) return
        const message = error instanceof ChatRequestError ? error.message : CONNECTION_FAILED_MESSAGE
        reportError(error, { feature: 'chat', failure: 'request' })
        dispatch({ type: 'failed', id, message })
      } finally {
        if (controllerRef.current === controller) controllerRef.current = null
      }
    },
    [transport],
  )

  const ask = useCallback(
    (question: string, askedAbout?: AskedAbout) => {
      if (controllerRef.current) return
      const id = `turn-${nextTurnNumber.current++}`
      dispatch({ type: 'asked', id, question, askedAbout })
      void runTurn(id, question, askedAbout)
    },
    [runTurn],
  )

  const stop = useCallback(() => {
    const controller = controllerRef.current
    if (!controller) return
    // Record the stop before aborting, so tokens already in flight are ignored by the reducer.
    dispatch({ type: 'stopped' })
    controller.abort()
  }, [])

  const retry = useCallback(
    (turnId: string) => {
      const turn = turns.find((candidate) => candidate.id === turnId)
      if (!turn || controllerRef.current) return
      dispatch({ type: 'retried', id: turnId })
      // Same question, same view: a retry must not quietly change what is being asked about.
      void runTurn(turnId, turn.question, turn.askedAbout)
    },
    [runTurn, turns],
  )

  // Leaving the page mid-answer must not leave a request running.
  useEffect(() => () => controllerRef.current?.abort(), [])

  return { turns, streaming: isStreaming(turns), ask, stop, retry }
}
