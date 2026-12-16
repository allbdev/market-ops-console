/** Stories for EvidenceList: several citations (one unresolved), and none. */
import { expect, fn } from 'storybook/test'
import preview from '../../.storybook/preview'
import { resolveCitation } from '#/domain/citations'
import { dataset } from '#/test/dataset'
import { EvidenceList } from './evidence-list'

const meta = preview.meta({
  component: EvidenceList,
  args: { citations: [], onSelectCitation: fn() },
  decorators: [
    (Story) => (
      <div className="max-w-[420px] bg-ai-surface p-5">
        <Story />
      </div>
    ),
  ],
})

export const WithCitations = meta.story({
  args: {
    citations: [
      { marketId: 'de', period: '2026-03', label: 'Germany, Mar 2026' },
      { regionId: 'eu', period: '2026-03', label: 'Europe, Mar 2026' },
      { marketId: 'atlantis', label: 'Atlantis' },
    ].map((citation) => resolveCitation(dataset, citation)),
  },
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('button', { name: /Europe, Mar 2026/ }))
    await expect(args.onSelectCitation).toHaveBeenCalled()
  },
})

export const NoCitations = meta.story({})
