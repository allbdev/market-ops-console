/**
 * The fake "AI" behind the assistant.
 *
 * There is no model here on purpose (the assignment asks for the intelligence to be faked):
 * a question is matched to a canned fixture and the fixture's answer is streamed back word by
 * word as Server-Sent Events, following the contract in `src/contract/chat.ts`.
 *
 * Kept separate from the route file so the matching and streaming logic can be unit tested
 * without a server.
 */
import type { ChatEvent, Fixture, FixturesFile } from '#/contract/chat'

/**
 * Finds the fixture for a question.
 *
 * Each fixture's keywords are matched as case-insensitive substrings of the question, in the
 * order the fixtures are listed; the first match wins. If nothing matches, the file's `default`
 * fixture is returned (a low-confidence "I don't have enough data" answer).
 */
export function pickFixture(question: string, file: FixturesFile): Fixture {
  const normalizedQuestion = question.toLowerCase()
  const match = file.fixtures.find((fixture) =>
    (fixture.keywords ?? []).some((keyword) => normalizedQuestion.includes(keyword.toLowerCase())),
  )
  return match ?? file.default
}

/**
 * Splits an answer into the chunks we stream: one word plus its trailing whitespace each, so
 * joining the chunks gives back the exact original text (line breaks included).
 */
export function splitIntoTokens(text: string): Array<string> {
  return text.match(/\S+\s*/g) ?? []
}

/** Serialises one event in SSE wire format: a `data:` line followed by a blank line. */
export function encodeEvent(event: ChatEvent): string {
  return `data: ${JSON.stringify(event)}\n\n`
}

/** The events a fixture produces, in order, before any timing is applied. */
export function eventsForFixture(fixture: Fixture): Array<ChatEvent> {
  // The error fixture simulates an upstream failure: one error event and nothing else.
  if (fixture.kind === 'error') {
    return [{ type: 'error', message: fixture.error ?? 'Something went wrong.' }]
  }

  const tokenEvents: Array<ChatEvent> = splitIntoTokens(fixture.answer.text).map((value) => ({
    type: 'token',
    value,
  }))

  // The final event carries what the trust surfaces render: citations and confidence.
  return [
    ...tokenEvents,
    {
      type: 'done',
      kind: fixture.kind,
      citations: fixture.answer.citations,
      confidence: fixture.answer.confidence,
    },
  ]
}

export interface StreamOptions {
  /** Pause between events, to make streaming visible. 0 in tests. */
  delayMs: number
  /** Aborted when the client disconnects or presses Stop; the stream then ends early. */
  signal?: AbortSignal
}

/**
 * Turns a fixture into a byte stream of SSE events, one event every `delayMs`.
 *
 * Stops quietly when `signal` aborts, so a user pressing Stop doesn't leave a timer running on
 * the server.
 */
export function streamFixture(
  fixture: Fixture,
  { delayMs, signal }: StreamOptions,
): ReadableStream<Uint8Array> {
  const encoder = new TextEncoder()
  const events = eventsForFixture(fixture)

  return new ReadableStream<Uint8Array>({
    async start(controller) {
      for (const event of events) {
        if (signal?.aborted) break
        controller.enqueue(encoder.encode(encodeEvent(event)))
        if (delayMs > 0 && event.type === 'token') await wait(delayMs, signal)
      }
      controller.close()
    },
  })
}

/** Resolves after `ms`, or straight away if `signal` aborts first. */
function wait(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve) => {
    const timer = setTimeout(resolve, ms)
    signal?.addEventListener(
      'abort',
      () => {
        clearTimeout(timer)
        resolve()
      },
      { once: true },
    )
  })
}
