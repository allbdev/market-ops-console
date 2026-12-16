/**
 * Unit tests for the mock assistant: fixture matching and the SSE stream it produces.
 * Runs against the real fixtures file, so a broken fixture fails here first.
 */
import { describe, expect, it } from 'vitest'
import { ChatEventSchema, FixturesFileSchema } from '#/contract/chat'
import type { ChatEvent } from '#/contract/chat'
import rawFixtures from '#/data/fixtures.json'
import { encodeEvent, eventsForFixture, pickFixture, splitIntoTokens, streamFixture } from './mock-chat'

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
