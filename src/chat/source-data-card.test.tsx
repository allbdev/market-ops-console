/** Tests for SourceDataCard: one row per citation, numbers from the dataset, unresolved rows. */
import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { resolveCitation } from '#/domain/citations'
import { dataset } from '#/test/dataset'
import { SourceDataCard } from './source-data-card'

describe('SourceDataCard', () => {
  it('shows each cited scope and period with its numbers from the dataset', () => {
    const citations = [
      resolveCitation(dataset, { marketId: 'de', period: '2026-03' }),
      resolveCitation(dataset, { marketId: 'atlantis', label: 'Atlantis' }),
    ]
    render(<SourceDataCard citations={citations} dataset={dataset} locale="en-US" />)

    const card = screen.getByRole('region', { name: 'Source data for this answer' })
    expect(card).toHaveTextContent('Source data, not AI')
    const germanyRow = screen.getByRole('rowheader', { name: 'Germany, Mar 2026' }).closest('tr')
    expect(germanyRow).not.toBeNull()
    expect(within(germanyRow as HTMLElement).getByText('-31.0%')).toHaveClass('text-status-off')
    expect(screen.getByRole('rowheader', { name: 'Atlantis' })).toBeInTheDocument()
    expect(screen.getByText('Not found in the data')).toBeInTheDocument()
  })
})
