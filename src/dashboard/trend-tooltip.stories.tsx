/** Stories for TrendTooltip: a hovered month, in US and German formats. */
import preview from '../../.storybook/preview'
import { scopeTrend } from '#/domain/kpis'
import { dataset } from '#/test/dataset'
import { TrendTooltip } from './trend-tooltip'

const meta = preview.meta({
  component: TrendTooltip,
  args: {
    active: true,
    label: '2026-03',
    trend: scopeTrend(dataset, { level: 'market', marketId: 'de' }),
    locale: 'en-US',
    currency: 'USD',
  },
})

export const Hovered = meta.story({})

export const German = meta.story({ args: { locale: 'de-DE' } })
