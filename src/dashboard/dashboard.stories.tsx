/** Stories for the whole dashboard body: the portfolio, a region, a market and a product. */
import { expect, fn } from 'storybook/test'
import preview from '../../.storybook/preview'
import { dataset } from '#/test/dataset'
import { hrefForScope } from '#/test/drill-href'
import { Dashboard } from './dashboard'

const meta = preview.meta({
  component: Dashboard,
  args: {
    dataset,
    scope: { level: 'portfolio' },
    period: '2026-05',
    mapMetric: 'attainment',
    locale: 'en-US',
    actions: { hrefForScope, drillTo: fn(), selectPeriod: fn() },
    onMapMetricChange: fn(),
  },
  decorators: [
    (Story) => (
      <div className="w-[1180px] bg-ground p-6">
        <Story />
      </div>
    ),
  ],
})

export const Portfolio = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { level: 1, name: 'Portfolio health' })).toBeInTheDocument()
  },
})

export const Region = meta.story({ args: { scope: { level: 'region', regionId: 'eu' } } })

export const MarketInMarch = meta.story({
  args: { scope: { level: 'market', marketId: 'de' }, period: '2026-03' },
})

export const Product = meta.story({
  args: { scope: { level: 'product', marketId: 'de', productId: 'veltrix' } },
})
