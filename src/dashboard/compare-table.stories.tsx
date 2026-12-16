/** Stories for CompareTable: the radar's numbers for four European markets. */
import preview from '../../.storybook/preview'
import { radarProfile, radarScales } from '#/domain/compare'
import { dataset } from '#/test/dataset'
import { CompareTable } from './compare-table'

const scales = radarScales(dataset)

const meta = preview.meta({
  component: CompareTable,
  args: {
    profiles: ['de', 'gb', 'fr', 'it'].map((id) => radarProfile(dataset, id, '2026-03', scales)),
    period: '2026-03',
    locale: 'en-US',
    currency: dataset.meta.currency,
  },
  decorators: [
    (Story) => (
      <div className="w-[640px] bg-surface p-4">
        <Story />
      </div>
    ),
  ],
})

export const FourMarkets = meta.story({})
export const GermanFormat = meta.story({ args: { locale: 'de-DE' } })
