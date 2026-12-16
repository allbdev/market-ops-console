/** Tests for AnswerNote: it renders its note. */
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { AnswerNote } from './answer-note'

describe('AnswerNote', () => {
  it('renders its content as a paragraph', () => {
    render(<AnswerNote>Evidence appears when the answer is complete.</AnswerNote>)
    expect(screen.getByText('Evidence appears when the answer is complete.').tagName).toBe('P')
  })
})
