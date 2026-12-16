/** Stories for MarketMapTable: the latest month, and an earlier month. */
import { expect, fn } from 'storybook/test'
import preview from '../../.storybook/preview'
import { NO_ALERTS, seedAlerts } from '#/test/alert-rules'
import { dataset } from '#/test/dataset'
import { hrefForScope } from '#/test/drill-href'
import { MarketMapTable } from './market-map-table'

const meta = preview.meta({
  component: MarketMapTable,
  args: {
    dataset,
    period: '2026-05',
    alerts: NO_ALERTS,
    locale: 'en-US',
    actions: { hrefForScope, drillTo: fn(), selectPeriod: fn(), showScopeAt: fn() },
  },
  decorators: [
    (Story) => (
      <div className="w-[760px] bg-surface p-4">
        <Story />
      </div>
    ),
  ],
})

export const Latest = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('link', { name: 'Spain' }))
    await expect(args.actions.drillTo).toHaveBeenCalledWith({ level: 'market', marketId: 'es' })
  },
})

export const March2026 = meta.story({ args: { period: '2026-03' } })

export const WithAlerts = meta.story({
  args: { alerts: seedAlerts() },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('rowheader', { name: /^Germany/ })).toHaveTextContent('2 alerts')
  },
})
