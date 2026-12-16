/** Tests for EvidenceList: numbered chips, clicks, and the no-evidence note. */
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { resolveCitation } from '#/domain/citations'
import { dataset } from '#/test/dataset'
import { EvidenceList } from './evidence-list'

describe('EvidenceList', () => {
  it('lists the citations as numbered chips and reports a click', async () => {
    const user = userEvent.setup()
    const onSelectCitation = vi.fn()
    const citations = [
      resolveCitation(dataset, { marketId: 'de', period: '2026-03', label: 'Germany, March dip' }),
      resolveCitation(dataset, { marketId: 'atlantis', label: 'Atlantis' }),
    ]
    render(<EvidenceList citations={citations} onSelectCitation={onSelectCitation} />)

    // The heading names the list, so a screen reader can say what the chips are on entering it.
    expect(
      screen.getByRole('list', { name: 'Evidence used. Select one to show it on the dashboard' }),
    ).toBeInTheDocument()
    expect(screen.getAllByRole('listitem')).toHaveLength(2)
    await user.click(screen.getByRole('button', { name: /Germany, March dip/ }))
    expect(onSelectCitation).toHaveBeenCalledWith(expect.objectContaining({ period: '2026-03' }))
  })

  it('says so when the answer cites nothing', () => {
    render(<EvidenceList citations={[]} onSelectCitation={vi.fn()} />)
    expect(screen.getByText(/cites no data/)).toBeInTheDocument()
    expect(screen.queryByRole('list')).not.toBeInTheDocument()
  })
})
