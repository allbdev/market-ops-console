/**
 * Unit tests for the mock assistant: fixture matching and the SSE stream it produces.
 * Runs against the real fixtures file, so a broken fixture fails here first.
 */
import { describe, expect, it } from 'vitest'
import { ChatEventSchema, FixturesFileSchema } from '#/contract/chat'
import type { ChatEvent } from '#/contract/chat'
import rawFixtures from '#/data/fixtures.json'
import { dataset } from '#/test/dataset'
import {
  UNMATCHED_PREFIX,
  encodeEvent,
  eventsForFixture,
  isAboutTheView,
  pickAnswer,
  pickFixture,
  splitIntoTokens,
  streamFixture,
} from './mock-chat'

const fixtures = FixturesFileSchema.parse(rawFixtures)

/** Reads a whole SSE byte stream and parses each `data:` line back into a typed event. */
async function readEvents(stream: ReadableStream<Uint8Array>): Promise<Array<ChatEvent>> {
  const text = await new Response(stream).text()
  return text
    .split('\n\n')
    .filter((chunk) => chunk.startsWith('data: '))
    .map((chunk) => ChatEventSchema.parse(JSON.parse(chunk.slice('data: '.length))))
}

describe('pickFixture', () => {
  it('matches keywords case-insensitively', () => {
    expect(pickFixture('Why did GERMANY dip?', fixtures).id).toBe('germany-dip')
  })

  it('takes the first fixture in file order when several match', () => {
    // "which markets" (at-risk) comes before "germany" (germany-dip) in the file.
    expect(pickFixture('Which markets look like Germany?', fixtures).id).toBe('at-risk')
  })

  it('falls back to the default low-confidence answer', () => {
    const fixture = pickFixture('What colour is the logo?', fixtures)
    expect(fixture.id).toBe('default')
    expect(fixture.answer.confidence).toBe('low')
  })
})

describe('pickAnswer', () => {
  const GERMANY_VIEW = { scope: { level: 'market', marketId: 'de' }, period: '2026-05' } as const

  it('recognises questions about the view on screen, and leaves the others alone', () => {
    for (const question of [
      'How is this market doing?',
      'Summarise Germany, May 2026',
      'summarize what is on screen',
      'What am I looking at?',
      'Anything odd here?',
    ]) {
      expect(isAboutTheView(question), question).toBe(true)
    }
    for (const question of ['Which markets are at risk this quarter, and why?', 'Where is growth fastest?']) {
      expect(isAboutTheView(question), question).toBe(false)
    }
  })

  it('answers a question about the view with its summary, computed from the data', () => {
    const answer = pickAnswer('How is this market doing?', GERMANY_VIEW, fixtures, dataset)
    expect(answer.id).toBe('view-summary')
    expect(answer.kind).toBe('normal')
    expect(answer.answer.confidence).toBe('high')
    expect(answer.answer.text).toMatch(/^Germany, May 2026: Revenue was/)
    expect(answer.answer.citations[0]).toEqual({
      marketId: 'de',
      period: '2026-05',
      label: 'Germany, May 2026',
    })
  })

  it('keeps the canned answers for their questions, even with a view', () => {
    expect(
      pickAnswer('Why did Germany’s revenue dip in March 2026?', GERMANY_VIEW, fixtures, dataset).id,
    ).toBe('germany-dip')
    expect(pickAnswer('Which markets are at risk this quarter?', GERMANY_VIEW, fixtures, dataset).id).toBe(
      'at-risk',
    )
  })

  it('still declines the future and still fails on purpose, whatever the view', () => {
    expect(pickAnswer('How will this market do next year?', GERMANY_VIEW, fixtures, dataset).kind).toBe(
      'abstain',
    )
    expect(pickAnswer('force error on this view', GERMANY_VIEW, fixtures, dataset).kind).toBe('error')
  })

  it('answers an unmatched question with the view summary, marked low confidence and saying so', () => {
    const answer = pickAnswer('Tell me about the weather', GERMANY_VIEW, fixtures, dataset)
    expect(answer.kind).toBe('low_confidence')
    expect(answer.answer.confidence).toBe('low')
    expect(answer.answer.text.startsWith(UNMATCHED_PREFIX)).toBe(true)
  })

  it('ignores a view that is not in the data, and falls back like before', () => {
    const unknown = { scope: { level: 'market', marketId: 'atlantis' }, period: '2026-05' } as const
    expect(pickAnswer('How is this market doing?', unknown, fixtures, dataset)).toBe(fixtures.default)
    const outOfRange = { scope: { level: 'portfolio' }, period: '2030-01' } as const
    expect(pickAnswer('Summarise this view', outOfRange, fixtures, dataset)).toBe(fixtures.default)
    expect(pickAnswer('How is this market doing?', undefined, fixtures, dataset)).toBe(fixtures.default)
  })
})

describe('splitIntoTokens', () => {
  it('keeps trailing whitespace so the tokens join back into the exact text', () => {
    const text = "Here's the portfolio.\n\nOverall it is  stable."
    expect(splitIntoTokens(text).join('')).toBe(text)
  })
})

describe('eventsForFixture', () => {
  it('emits only one error event for the error fixture', () => {
    const events = eventsForFixture(pickFixture('force error', fixtures))
    expect(events).toHaveLength(1)
    expect(events[0]?.type).toBe('error')
  })

  it('ends a normal answer with a done event carrying citations and confidence', () => {
    const events = eventsForFixture(pickFixture('Why did Germany dip?', fixtures))
    const last = events.at(-1)
    expect(last).toMatchObject({ type: 'done', kind: 'normal', confidence: 'high' })
    expect(last?.type === 'done' && last.citations.length).toBeGreaterThan(0)
  })

  it('abstains with no citations when the question is beyond the data horizon', () => {
    const last = eventsForFixture(pickFixture('Will sales grow next year?', fixtures)).at(-1)
    expect(last).toMatchObject({ type: 'done', kind: 'abstain', citations: [] })
  })
})

describe('streamFixture', () => {
  it('streams valid SSE events whose tokens rebuild the answer', async () => {
    const fixture = pickFixture('Which markets are at risk?', fixtures)
    const events = await readEvents(streamFixture(fixture, { delayMs: 0 }))

    const text = events.map((event) => (event.type === 'token' ? event.value : '')).join('')
    expect(text).toBe(fixture.answer.text)
    expect(events.at(-1)?.type).toBe('done')
  })

  it('stops early when the signal aborts', async () => {
    const controller = new AbortController()
    controller.abort()
    const events = await readEvents(
      streamFixture(fixtures.default, { delayMs: 0, signal: controller.signal }),
    )
    expect(events).toHaveLength(0)
  })

  it('encodes each event as one data line followed by a blank line', () => {
    expect(encodeEvent({ type: 'token', value: 'Hi ' })).toBe('data: {"type":"token","value":"Hi "}\n\n')
  })
})
