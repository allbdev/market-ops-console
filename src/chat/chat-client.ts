/**
 * The network side of the chat: posts a question to `/api/chat` and yields the answer's events
 * as they stream in.
 *
 * Uses `fetch` with a stream reader rather than `EventSource`, because `EventSource` can only
 * send GET requests and can't be cancelled with an `AbortSignal`. The chat hook depends on the
 * `ChatTransport` type, not on this module, so tests and stories can pass a scripted transport
 * instead of faking the network.
 */
import type { ChatContext, ChatEvent } from '#/contract/chat'
import { createSseParser } from './sse-parser'

/**
 * Sends a question, with the view it is about when there is one, and yields the answer's
 * events. Must stop when `signal` aborts.
 */
export type ChatTransport = (
  question: string,
  signal: AbortSignal,
  context?: ChatContext,
) => AsyncIterable<ChatEvent>

/** A failure before any answer streamed (bad request, server down). `message` is shown to users. */
export class ChatRequestError extends Error {
  override name = 'ChatRequestError'
}

/** Builds a user-facing message from a failed response. */
async function describeFailedResponse(response: Response): Promise<string> {
  if (response.status === 400) {
    return 'The assistant could not read that question. Try rephrasing it.'
  }
  return `The assistant is unavailable right now (HTTP ${response.status}).`
}

/** The real transport: `POST /api/chat`, read as Server-Sent Events. */
export const streamChat: ChatTransport = async function* streamChat(question, signal, context) {
  const response = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ question, context }),
    signal,
  })

  if (!response.ok || response.body === null) {
    throw new ChatRequestError(await describeFailedResponse(response))
  }

  // TextDecoderStream keeps multi-byte characters intact when they straddle two network chunks.
  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader()
  const parser = createSseParser()

  try {
    for (let chunk = await reader.read(); !chunk.done; chunk = await reader.read()) {
      yield* parser.push(chunk.value)
    }
    yield* parser.flush()
  } finally {
    // Runs on normal end, on abort, and when the consumer stops iterating early.
    reader.releaseLock()
  }
}
