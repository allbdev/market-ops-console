/**
 * Tests for the chat reducer: each state transition, and that late events can't change a
 * finished answer.
 */
import { describe, expect, it } from 'vitest'
import { chatReducer, isStreaming } from './chat-reducer'
import type { ChatAction, ChatTurn } from './chat-reducer'

const run = (actions: Array<ChatAction>, start: Array<ChatTurn> = []) => actions.reduce(chatReducer, start)

const asked: ChatAction = { type: 'asked', id: 't1', question: 'Why did Germany dip?' }

describe('chatReducer', () => {
  it('accumulates tokens while streaming', () => {
    const turns = run([
      asked,
      { type: 'token', id: 't1', value: 'Germany ' },
      { type: 'token', id: 't1', value: 'fell.' },
    ])
    expect(turns[0]?.answer).toEqual({ status: 'streaming', text: 'Germany fell.' })
    expect(isStreaming(turns)).toBe(true)
  })

  it('keeps the text and adds evidence when completed', () => {
    const turns = run([
      asked,
      { type: 'token', id: 't1', value: 'Germany fell.' },
      { type: 'completed', id: 't1', kind: 'normal', confidence: 'high', citations: [{ marketId: 'de' }] },
    ])
    expect(turns[0]?.answer).toEqual({
      status: 'done',
      text: 'Germany fell.',
      kind: 'normal',
      confidence: 'high',
      citations: [{ marketId: 'de' }],
    })
    expect(isStreaming(turns)).toBe(false)
  })

  it('keeps the partial text when stopped, and ignores tokens that arrive after', () => {
    const turns = run([
      asked,
      { type: 'token', id: 't1', value: 'Germany ' },
      { type: 'stopped' },
      { type: 'token', id: 't1', value: 'late' },
      { type: 'completed', id: 't1', kind: 'normal', confidence: 'high', citations: [] },
    ])
    expect(turns[0]?.answer).toEqual({ status: 'stopped', text: 'Germany ' })
  })

  it('records a failure with its message', () => {
    const turns = run([asked, { type: 'failed', id: 't1', message: 'Timed out' }])
    expect(turns[0]?.answer).toEqual({ status: 'error', text: '', message: 'Timed out' })
  })

  it('restarts a failed or stopped turn in place on retry', () => {
    const failed = run([asked, { type: 'failed', id: 't1', message: 'Timed out' }])
    const retried = chatReducer(failed, { type: 'retried', id: 't1' })
    expect(retried).toHaveLength(1)
    expect(retried[0]).toMatchObject({
      question: 'Why did Germany dip?',
      answer: { status: 'streaming', text: '' },
    })
  })

  it('does not restart a finished answer', () => {
    const done = run([
      asked,
      { type: 'completed', id: 't1', kind: 'abstain', confidence: 'low', citations: [] },
    ])
    expect(chatReducer(done, { type: 'retried', id: 't1' })).toEqual(done)
  })

  it('only touches the turn the event is for', () => {
    const turns = run([
      asked,
      { type: 'completed', id: 't1', kind: 'normal', confidence: 'high', citations: [] },
      { type: 'asked', id: 't2', question: 'Next?' },
      { type: 'token', id: 't2', value: 'Hi' },
    ])
    expect(turns.map((turn) => turn.answer.status)).toEqual(['done', 'streaming'])
  })
})
