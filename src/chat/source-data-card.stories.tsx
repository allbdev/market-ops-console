/**
 * The "Source data, not AI" card, with the citations from the at-risk answer plus one that
 * doesn't resolve.
 */
import preview from '../../.storybook/preview'
import { resolveCitation } from '#/domain/citations'
import { dataset } from '#/test/dataset'
import { SourceDataCard } from './source-data-card'

const meta = preview.meta({
  component: SourceDataCard,
  args: { dataset, locale: 'en-US', citations: [] },
  decorators: [
    (Story) => (
      <div className="max-w-[420px] p-5">
        <Story />
      </div>
    ),
  ],
})

export const AtRiskAnswer = meta.story({
  args: {
    citations: [
      { marketId: 'de', period: '2026-05' },
      { marketId: 'de', period: '2026-03' },
      { marketId: 'it', period: '2026-05' },
      { marketId: 'br', period: '2026-05' },
    ].map((citation) => resolveCitation(dataset, citation)),
  },
})

export const WithUnresolvedRow = meta.story({
  args: {
    citations: [
      { regionId: 'apac', period: '2026-05' },
      { marketId: 'atlantis', label: 'Atlantis' },
    ].map((citation) => resolveCitation(dataset, citation)),
  },
})

export const GermanLocale = meta.story({
  args: {
    locale: 'de-DE',
    citations: [{ marketId: 'de', period: '2026-03' }].map((citation) => resolveCitation(dataset, citation)),
  },
})
