/** Tests for the chat request contract: the question, and the view it was asked about. */
import { describe, expect, it } from 'vitest'
import { ChatRequestSchema } from './chat'

describe('ChatRequestSchema', () => {
  it('accepts a bare question, as before', () => {
    expect(ChatRequestSchema.parse({ question: '  Why did Germany dip?  ' })).toEqual({
      question: 'Why did Germany dip?',
    })
  })

  it('accepts the view the question was asked about, at every level of the drill path', () => {
    for (const scope of [
      { level: 'portfolio' },
      { level: 'region', regionId: 'eu' },
      { level: 'market', marketId: 'de' },
      { level: 'product', marketId: 'de', productId: 'veltrix' },
    ]) {
      const parsed = ChatRequestSchema.parse({
        question: 'How is this doing?',
        context: { scope, period: '2026-05' },
      })
      expect(parsed.context?.scope).toEqual(scope)
    }
  })

  it('rejects a malformed view instead of guessing', () => {
    const bad = [
      { scope: { level: 'market' }, period: '2026-05' },
      { scope: { level: 'galaxy' }, period: '2026-05' },
      { scope: { level: 'portfolio' }, period: 'May 2026' },
      { scope: { level: 'product', productId: 'veltrix' }, period: '2026-05' },
    ]
    for (const context of bad) {
      expect(ChatRequestSchema.safeParse({ question: 'Q', context }).success, JSON.stringify(context)).toBe(
        false,
      )
    }
  })
})
