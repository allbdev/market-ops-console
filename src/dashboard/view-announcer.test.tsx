/**
 * Tests for ViewAnnouncer: silent on first render, speaks each later view, including a return,
 * and holds back while quiet (a replay) without repeating the last view when it ends.
 */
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

  it('is not a live region while quiet, and does not repeat the last view when it ends', () => {
    const { rerender, container } = render(<ViewAnnouncer view="Germany, May 2026" />)
    rerender(<ViewAnnouncer view="Germany, Jun 2025" quiet />)
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
    expect(container.firstElementChild).toHaveAttribute('aria-live', 'off')

    rerender(<ViewAnnouncer view="Germany, May 2026" quiet />)
    rerender(<ViewAnnouncer view="Germany, May 2026" />)
    // Live again, with the text it already had: nothing changed, so nothing is read.
    expect(screen.getByRole('status')).toHaveTextContent('Showing Germany, May 2026')
  })
})
