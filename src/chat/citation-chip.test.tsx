/** Tests for CitationChip: a resolved chip is a button, an unresolved one is not. */
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { resolveCitation } from '#/domain/citations'
import { dataset } from '#/test/dataset'
import { CitationChip } from './citation-chip'

describe('CitationChip', () => {
  it('shows a resolved citation on the dashboard when clicked', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()
    const citation = resolveCitation(dataset, {
      marketId: 'de',
      period: '2026-03',
      label: 'Germany, March dip',
    })
    render(<CitationChip number={1} citation={citation} onSelect={onSelect} />)

    // The name says what the chip is: reached by Tab, "1 Germany, March dip" alone gave no context.
    const chip = screen.getByRole('button', { name: 'Evidence 1: Germany, March dip, show on the dashboard' })
    await user.click(chip)
    expect(onSelect).toHaveBeenCalledWith(citation)
  })

  it('lists an unresolved citation with the reason, not as a button', () => {
    const citation = resolveCitation(dataset, { marketId: 'atlantis', label: 'Atlantis' })
    render(<CitationChip number={2} citation={citation} onSelect={vi.fn()} />)
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
    expect(screen.getByText(/not found in the data: Unknown market "atlantis"/)).toBeInTheDocument()
  })
})
