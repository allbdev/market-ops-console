/** Tests for VoiceContainer: the "AI generated" label, the badge, busy state and the neutral look. */
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { VoiceContainer } from './voice-container'

describe('VoiceContainer', () => {
  it('is an article named "Assistant answer", labelled as AI generated, with its badge', () => {
    render(
      <VoiceContainer variant="high" busy={false} neutral={false}>
        <p>Germany fell.</p>
      </VoiceContainer>,
    )
    const answer = screen.getByRole('article', { name: 'Assistant answer' })
    expect(answer).toHaveTextContent('AI generated')
    expect(answer).toHaveTextContent('High confidence')
    expect(answer).toHaveTextContent('Germany fell.')
    expect(answer).toHaveAttribute('aria-busy', 'false')
    expect(answer).toHaveClass('border-ai-border')
  })

  it('is busy while streaming', () => {
    render(
      <VoiceContainer variant="writing" busy neutral={false}>
        <p>Germany</p>
      </VoiceContainer>,
    )
    expect(screen.getByRole('article')).toHaveAttribute('aria-busy', 'true')
  })

  it('uses the quieter grey box for an abstention', () => {
    render(
      <VoiceContainer variant="abstain" busy={false} neutral>
        <p>I can’t answer that.</p>
      </VoiceContainer>,
    )
    expect(screen.getByRole('article')).toHaveClass('border-line-strong')
  })
})
