/** Tests for SkipLink: points at the target and moves keyboard focus to it. */
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { SkipLink } from './skip-link'

describe('SkipLink', () => {
  it('links to the target and moves focus there when followed', async () => {
    render(
      <>
        <SkipLink targetId="content" />
        <button type="button">Top bar control</button>
        <main id="content" tabIndex={-1}>
          Content
        </main>
      </>,
    )
    const link = screen.getByRole('link', { name: 'Skip to main content' })
    expect(link).toHaveAttribute('href', '#content')

    await userEvent.tab()
    expect(link).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    expect(screen.getByRole('main')).toHaveFocus()
  })

  it('takes a custom label', () => {
    render(<SkipLink targetId="rules">Skip to the alert rules</SkipLink>)
    expect(screen.getByRole('link', { name: 'Skip to the alert rules' })).toBeInTheDocument()
  })
})
