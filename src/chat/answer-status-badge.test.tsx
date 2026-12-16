/** Tests for AnswerStatusBadge: every variant pairs a word with an icon. */
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { AnswerStatusBadge, answerStatusLabel } from './answer-status-badge'
import type { AnswerStatusBadgeVariant } from './answer-status-badge'

const VARIANTS: Array<AnswerStatusBadgeVariant> = ['high', 'medium', 'low', 'abstain', 'stopped', 'writing']

describe('AnswerStatusBadge', () => {
  it.each(VARIANTS)('shows a word and an icon for %s, so colour is never the only signal', (variant) => {
    const { container } = render(<AnswerStatusBadge variant={variant} />)
    expect(screen.getByText(answerStatusLabel(variant))).toBeInTheDocument()
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
  })

  it('labels each state in words', () => {
    expect(answerStatusLabel('high')).toBe('High confidence')
    expect(answerStatusLabel('stopped')).toBe('Stopped, partial answer')
  })
})
