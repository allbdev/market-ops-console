/** Stories for KpiTile: each tone, and a tile with no detail line. */
import preview from '../../.storybook/preview'
import { KpiTile } from './kpi-tile'

const meta = preview.meta({
  component: KpiTile,
  args: {
    label: 'Growth vs prior year',
    value: '+7.3%',
    detail: '+7.3% vs May 2025',
    detailTone: 'positive',
  },
  decorators: [
    (Story) => (
      <dl className="w-[240px] bg-ground p-4">
        <Story />
      </dl>
    ),
  ],
})

export const Positive = meta.story({})

export const Negative = meta.story({
  args: { value: '−9.7%', detail: '−9.7% vs May 2025', detailTone: 'negative' },
})

export const Neutral = meta.story({
  args: {
    label: 'Forecast attainment',
    value: '100.4%',
    detail: '$22.9M actual vs $22.7M forecast',
    detailTone: 'neutral',
  },
})

export const NoDetail = meta.story({ args: { label: 'Strongest grower', value: 'n/a', detail: undefined } })
