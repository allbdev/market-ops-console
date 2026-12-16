/**
 * Tests for the SSE parser: events split across chunks, several events per chunk, every line
 * ending, keep-alives, and contract violations.
 */
import { describe, expect, it } from 'vitest'
import { createSseParser, UNREADABLE_EVENT_MESSAGE } from './sse-parser'

const token = (value: string) => `data: ${JSON.stringify({ type: 'token', value })}\n\n`
const done = `data: ${JSON.stringify({ type: 'done', kind: 'normal', citations: [], confidence: 'high' })}\n\n`

describe('createSseParser', () => {
  it('parses several events in one chunk', () => {
    const parser = createSseParser()
    expect(parser.push(token('Hello ') + token('world') + done)).toEqual([
      { type: 'token', value: 'Hello ' },
      { type: 'token', value: 'world' },
      { type: 'done', kind: 'normal', citations: [], confidence: 'high' },
    ])
  })

  it('waits for the rest of an event split across chunks', () => {
    const parser = createSseParser()
    const event = token('Germany ')
    expect(parser.push(event.slice(0, 10))).toEqual([])
    expect(parser.push(event.slice(10, -1))).toEqual([])
    expect(parser.push(event.slice(-1))).toEqual([{ type: 'token', value: 'Germany ' }])
  })

  it('still works when the stream arrives one character at a time', () => {
    const parser = createSseParser()
    const events = [...token('−31%')].flatMap((character) => parser.push(character))
    expect(events).toEqual([{ type: 'token', value: '−31%' }])
  })

  it('accepts CRLF line endings, even when the CR and LF arrive in different chunks', () => {
    const parser = createSseParser()
    const event = token('Hi').replace(/\n/g, '\r\n')
    const splitInsideLineEnd = event.indexOf('\r\n') + 1
    expect(parser.push(event.slice(0, splitInsideLineEnd))).toEqual([])
    expect(parser.push(event.slice(splitInsideLineEnd))).toEqual([{ type: 'token', value: 'Hi' }])
  })

  it('ignores keep-alive comments', () => {
    expect(createSseParser().push(': keep-alive\n\n' + token('a'))).toEqual([{ type: 'token', value: 'a' }])
  })

  it('passes a server error event through', () => {
    const errorEvent = `data: ${JSON.stringify({ type: 'error', message: 'Timed out' })}\n\n`
    expect(createSseParser().push(errorEvent)).toEqual([{ type: 'error', message: 'Timed out' }])
  })

  it('turns malformed JSON or an off-contract event into a readable error', () => {
    const parser = createSseParser()
    expect(parser.push('data: {not json\n\n')).toEqual([{ type: 'error', message: UNREADABLE_EVENT_MESSAGE }])
    expect(parser.push('data: {"type":"token"}\n\n')).toEqual([
      { type: 'error', message: UNREADABLE_EVENT_MESSAGE },
    ])
  })

  it('flushes a final event that has no trailing blank line', () => {
    const parser = createSseParser()
    expect(parser.push(done.trimEnd())).toEqual([])
    expect(parser.flush()).toHaveLength(1)
    expect(parser.flush()).toEqual([])
  })
})
