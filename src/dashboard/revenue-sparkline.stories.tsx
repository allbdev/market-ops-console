/** Stories for RevenueSparkline: Germany's dip, China's climb, and a flat line. */
import preview from '../../.storybook/preview'
import { revenueWindow } from '#/domain/market-rows'
import { dataset } from '#/test/dataset'
import { RevenueSparkline } from './revenue-sparkline'

const meta = preview.meta({
  component: RevenueSparkline,
  args: { points: revenueWindow(dataset, 'de', '2026-05'), locale: 'en-US', currency: 'USD' },
})

export const GermanyDip = meta.story({})

export const China = meta.story({ args: { points: revenueWindow(dataset, 'cn', '2026-05') } })

export const Flat = meta.story({
  args: {
    points: [
      { period: '2026-03', revenue: 100 },
      { period: '2026-04', revenue: 100 },
      { period: '2026-05', revenue: 100 },
    ],
  },
})

export const Large = meta.story({ args: { width: 240, height: 64 } })
