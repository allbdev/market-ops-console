/** Tests for AlertMarker: tone by severity, count text, accessible detail, and nothing when empty. */
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { AlertSeverity } from '#/contract/alert-rule'
import type { MarketAlert } from '#/domain/alerts'
import { seedAlerts } from '#/test/alert-rules'
import { AlertMarker } from './alert-marker'

function alertWith(severity: AlertSeverity): MarketAlert {
  return {
    value: 90,
    rule: {
      id: severity,
      name: `A ${severity} rule`,
      metric: 'attainment',
      operator: 'below',
      threshold: 95,
      scope: { kind: 'all' },
      severity,
      enabled: true,
    },
  }
}

describe('AlertMarker', () => {
  it('renders nothing for a market without alerts', () => {
    const { container } = render(<AlertMarker alerts={[]} />)
    expect(container).toBeEmptyDOMElement()
  })

  it('counts the rules and names them for screen readers and on hover', () => {
    render(<AlertMarker alerts={seedAlerts().get('de') ?? []} />)
    const badge = screen.getByText('2 alerts').parentElement
    expect(badge).toHaveTextContent(
      '2 alerts: matches Shrinking markets (critical), Attainment below 95% (warning)',
    )
    expect(badge).toHaveAttribute(
      'title',
      'Matches Shrinking markets (critical), Attainment below 95% (warning)',
    )
  })

  it.each([
    ['critical', 'text-status-off'],
    ['warning', 'text-status-risk-ink'],
    ['info', 'text-ink-secondary'],
  ] as const)('takes a %s tone from the most severe rule', (severity, toneClass) => {
    render(<AlertMarker alerts={[alertWith(severity)]} />)
    expect(screen.getByText('Alert').parentElement).toHaveClass(toneClass)
  })

  it('keeps the word for screen readers when compact', () => {
    render(<AlertMarker alerts={[alertWith('warning')]} compact />)
    expect(screen.getByText('Alert')).toHaveClass('sr-only')
  })
})
