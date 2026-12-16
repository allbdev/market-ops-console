/** Tests for Badge: content and tone. */
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Badge } from './badge'

describe('Badge', () => {
  it('renders its content in the neutral tone by default', () => {
    render(<Badge>Germany, Mar 2026</Badge>)
    expect(screen.getByText('Germany, Mar 2026')).toHaveClass('bg-surface-subtle')
  })

  it('applies a status tone', () => {
    render(<Badge variant="negative">Off track</Badge>)
    expect(screen.getByText('Off track')).toHaveClass('text-status-off')
  })
})
