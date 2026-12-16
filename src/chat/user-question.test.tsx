/** Tests for UserQuestion: the question and its screen-reader prefix. */
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { UserQuestion } from './user-question'

describe('UserQuestion', () => {
  it('shows the question, introduced as the user’s own for screen readers', () => {
    render(<UserQuestion question="Why did Germany dip?" />)
    const bubble = screen.getByText('Why did Germany dip?')
    expect(bubble).toHaveTextContent('You asked: Why did Germany dip?')
    expect(screen.getByText('You asked:')).toHaveClass('sr-only')
  })
})
