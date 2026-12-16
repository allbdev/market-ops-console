/** Tests for ViewAnnouncer: silent on first render, speaks each later view, including a return. */
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { ViewAnnouncer } from './view-announcer'

describe('ViewAnnouncer', () => {
  it('says nothing about the first view', () => {
    render(<ViewAnnouncer view="Portfolio, May 2026" />)
    expect(screen.getByRole('status')).toBeEmptyDOMElement()
  })

  it('announces a new view, and a return to the first one', () => {
    const { rerender } = render(<ViewAnnouncer view="Portfolio, May 2026" />)
    rerender(<ViewAnnouncer view="Germany, May 2026" />)
    expect(screen.getByRole('status')).toHaveTextContent('Showing Germany, May 2026')
    rerender(<ViewAnnouncer view="Portfolio, May 2026" />)
    expect(screen.getByRole('status')).toHaveTextContent('Showing Portfolio, May 2026')
  })
})
