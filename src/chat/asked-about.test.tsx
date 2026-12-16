/** Tests for AskedAbout: the note saying which view a question was asked about. */
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { AskedAbout } from './asked-about'

describe('AskedAbout', () => {
  it('says which view the question was about', () => {
    render(<AskedAbout label="Germany, May 2026" />)
    expect(screen.getByText('Asked about Germany, May 2026')).toBeInTheDocument()
  })
})
