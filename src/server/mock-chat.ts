/**
 * The fake "AI" behind the assistant.
 *
 * There is no model here on purpose (the assignment asks for the intelligence to be faked):
 * a question is matched to a canned fixture and the fixture's answer is streamed back word by
 * word as Server-Sent Events, following the contract in `src/contract/chat.ts`.
 *
 * Questions about the view on screen ("How is this market doing?") get an answer built from the
 * real numbers for that view (`domain/view-summary.ts`). That is templated text, not a model:
 * honest about what the data says, but it only ever summarises, it doesn't reason.
 *
 * Kept separate from the route file so the matching and streaming logic can be unit tested
 * without a server.
 */
import type { ChatContext, ChatEvent, Fixture, FixturesFile } from '#/contract/chat'
import type { Dataset } from '#/contract/dataset'
import { scopeExists } from '#/domain/scope'
import { summariseView } from '#/domain/view-summary'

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
 * Phrases that point at the view on screen rather than at a named market. Word boundaries keep
 * "where" from matching "here"; "this quarter" stays with the at-risk fixture on purpose.
 */
const ABOUT_THE_VIEW =
  /\b(this (market|region|product|country|view|page|month|period)|here|on (the )?screen|current(ly)?|summari[sz]e|how('s| is) (it|this) doing|what am i looking at)\b/i

/** Said before a summary given to a question nothing matched, so it is never mistaken for an answer. */
export const UNMATCHED_PREFIX =
  'I can’t match that question to the data, so here is what the view you are looking at shows instead. '

/** True when the question is about the view on screen. */
export function isAboutTheView(question: string): boolean {
  return ABOUT_THE_VIEW.test(question)
}

/** The view, if the context names one that exists in the dataset. */
function knownContext(dataset: Dataset, context: ChatContext | undefined): ChatContext | undefined {
  if (context === undefined) return undefined
  const valid = scopeExists(dataset, context.scope) && dataset.meta.periods.includes(context.period)
  return valid ? context : undefined
}

/** The view summary as a fixture, so it streams through exactly the same code as canned answers. */
function viewFixture(dataset: Dataset, context: ChatContext, matched: boolean): Fixture {
  const summary = summariseView(dataset, context.scope, context.period)
  return matched
    ? {
        id: 'view-summary',
        kind: 'normal',
        answer: { text: summary.text, citations: summary.citations, confidence: 'high' },
      }
    : {
        id: 'view-summary-unmatched',
        kind: 'low_confidence',
        answer: { text: UNMATCHED_PREFIX + summary.text, citations: summary.citations, confidence: 'low' },
      }
}

/**
 * Picks the answer for a question, given the view it was asked about.
 *
 * In order:
 * 1. An abstain or error fixture wins, so "next year" still declines and "force error" still
 *    fails, whatever is on screen.
 * 2. A question about the view on screen gets the view summary (high confidence: every number
 *    is computed from the data).
 * 3. Any other fixture whose keywords match.
 * 4. Nothing matched but there is a view: its summary, marked low confidence and saying the
 *    question wasn't understood.
 * 5. Nothing matched and no view: the default fixture.
 */
export function pickAnswer(
  question: string,
  context: ChatContext | undefined,
  file: FixturesFile,
  dataset: Dataset,
): Fixture {
  const fixture = pickFixture(question, file)
  const matchedFixture = fixture === file.default ? null : fixture
  if (matchedFixture !== null && (matchedFixture.kind === 'abstain' || matchedFixture.kind === 'error')) {
    return matchedFixture
  }

  const view = knownContext(dataset, context)
  if (view !== undefined && isAboutTheView(question)) return viewFixture(dataset, view, true)
  if (matchedFixture !== null) return matchedFixture
  if (view !== undefined) return viewFixture(dataset, view, false)
  return file.default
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
