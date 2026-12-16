/**
 * A citation chip that resolves to real data (clickable) and one that doesn't (listed, not
 * clickable, with the reason).
 */
import { expect, fn } from 'storybook/test'
import preview from '../../.storybook/preview'
import { resolveCitation } from '#/domain/citations'
import { dataset } from '#/test/dataset'
import { CitationChip } from './citation-chip'

const meta = preview.meta({
  component: CitationChip,
  args: { number: 1, onSelect: fn() },
})

export const Resolved = meta.story({
  args: {
    citation: resolveCitation(dataset, { marketId: 'de', period: '2026-03', label: 'Germany, March dip' }),
  },
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('button', { name: /Germany, March dip/ }))
    await expect(args.onSelect).toHaveBeenCalled()
  },
})

export const Unresolved = meta.story({
  args: { number: 2, citation: resolveCitation(dataset, { marketId: 'atlantis', label: 'Atlantis' }) },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('button')).not.toBeInTheDocument()
    await expect(canvas.getByText(/not found in the data/)).toBeInTheDocument()
  },
})
