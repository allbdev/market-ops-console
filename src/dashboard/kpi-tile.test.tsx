/** Tests for KpiTile and toneOf: label, value, detail, and the tone of a change. */
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { KpiTile, toneOf } from './kpi-tile'

describe('KpiTile', () => {
  it('shows the label as the term and the value and detail as its descriptions', () => {
    render(
      <dl>
        <KpiTile label="Revenue, May 2026" value="$22.9M" detail="+7.3% vs May 2025" detailTone="positive" />
      </dl>,
    )
    expect(screen.getByRole('term')).toHaveTextContent('Revenue, May 2026')
    const [value, detail] = screen.getAllByRole('definition')
    expect(value).toHaveTextContent('$22.9M')
    expect(detail).toHaveTextContent('+7.3% vs May 2025')
    expect(detail).toHaveClass('text-source')
  })

  it('leaves the detail out when there is none', () => {
    render(
      <dl>
        <KpiTile label="Strongest grower" value="n/a" />
      </dl>,
    )
    expect(screen.getAllByRole('definition')).toHaveLength(1)
  })
})

describe('toneOf', () => {
  it('is positive above zero, negative below, neutral at zero or with no value', () => {
    expect(toneOf(4.2)).toBe('positive')
    expect(toneOf(-1)).toBe('negative')
    expect(toneOf(0)).toBe('neutral')
    expect(toneOf(null)).toBe('neutral')
  })
})
