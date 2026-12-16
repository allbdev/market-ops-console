/** Tests for SeverityBadge: the word is always printed, with its own icon. */
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { SEVERITY_STYLES, SeverityBadge } from './severity-badge'

describe('SeverityBadge', () => {
  it('prints the severity as a word', () => {
    render(<SeverityBadge severity="critical" />)
    expect(screen.getByText('Critical')).toHaveClass('text-status-off')
  })

  it('gives each severity a different icon, so colour is not the only signal', () => {
    const icons = Object.values(SEVERITY_STYLES).map((style) => style.icon)
    expect(new Set(icons).size).toBe(icons.length)
  })
})
