/**
 * Stories for the whole dashboard body: the portfolio, a region, a market and a product, and
 * the analyst view with its extra sections.
 */
import { expect, fn } from 'storybook/test'
import preview from '../../.storybook/preview'
import { seedAlerts } from '#/test/alert-rules'
import { dataset } from '#/test/dataset'
import { hrefForScope } from '#/test/drill-href'
import { Dashboard } from './dashboard'

const meta = preview.meta({
  component: Dashboard,
  args: {
    dataset,
    scope: { level: 'portfolio' },
    period: '2026-05',
    mode: 'executive',
    mapMetric: 'attainment',
    comparedIds: ['cn', 'us', 'jp', 'gb'],
    alerts: seedAlerts(),
    locale: 'en-US',
    actions: { hrefForScope, drillTo: fn(), selectPeriod: fn(), showScopeAt: fn() },
    onMapMetricChange: fn(),
    onCompareChange: fn(),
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

export const AnalystGermanyInMarch = meta.story({
  args: {
    mode: 'analyst',
    scope: { level: 'market', marketId: 'de' },
    period: '2026-03',
    comparedIds: ['de', 'gb', 'fr', 'it'],
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('region', { name: 'Compare markets, Mar 2026' })).toBeInTheDocument()
    await expect(
      canvas.getByRole('region', { name: 'Year-on-year growth by market and month' }),
    ).toBeInTheDocument()
    await expect(canvas.getByRole('region', { name: 'Every market in Europe, Mar 2026' })).toBeInTheDocument()
  },
})
