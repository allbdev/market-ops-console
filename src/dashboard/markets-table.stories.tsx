/**
 * Stories for MarketsTable: the latest month, with alert markers, March 2026, sorted by revenue,
 * and narrowed to a region or to a market's neighbours when drilled in.
 */
import { expect, fn } from 'storybook/test'
import preview from '../../.storybook/preview'
import { NO_ALERTS, seedAlerts } from '#/test/alert-rules'
import { dataset } from '#/test/dataset'
import { hrefForScope } from '#/test/drill-href'
import { MarketsTable } from './markets-table'

const meta = preview.meta({
  component: MarketsTable,
  args: {
    dataset,
    scope: { level: 'portfolio' },
    period: '2026-05',
    alerts: NO_ALERTS,
    locale: 'en-US',
    actions: { hrefForScope, drillTo: fn(), selectPeriod: fn(), showScopeAt: fn() },
  },
  decorators: [
    (Story) => (
      <div className="w-[960px]">
        <Story />
      </div>
    ),
  ],
})

export const Latest = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole('rowheader')).toHaveLength(13)
  },
})

export const WithAlerts = meta.story({
  args: { alerts: seedAlerts() },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('rowheader', { name: /^Germany/ })).toHaveTextContent('2 alerts')
  },
})

export const March2026 = meta.story({ args: { period: '2026-03' } })

export const SortByRevenue = meta.story({
  play: async ({ canvas, userEvent }) => {
    const header = canvas.getByRole('columnheader', { name: /^Revenue/ })
    await userEvent.click(canvas.getByRole('button', { name: /^Revenue/ }))
    await expect(header).toHaveAttribute('aria-sort', 'descending')
  },
})

export const GermanNumbers = meta.story({ args: { locale: 'de-DE' } })

export const InARegion = meta.story({
  args: { scope: { level: 'region', regionId: 'eu' } },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('region', { name: 'Every market in Europe, May 2026' })).toBeInTheDocument()
    await expect(canvas.getAllByRole('rowheader')).toHaveLength(5)
  },
})

export const MarketInView = meta.story({
  args: { scope: { level: 'market', marketId: 'de' } },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('rowheader', { name: /^Germany/ })).toHaveTextContent('(in view)')
  },
})
