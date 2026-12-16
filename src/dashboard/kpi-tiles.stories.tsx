/**
 * Stories for the headline tiles: the row at each drill level (portfolio, region, market,
 * product), and in the German format. Single tiles have their own stories.
 */
import { expect, fn } from 'storybook/test'
import preview from '../../.storybook/preview'
import { dataset } from '#/test/dataset'
import { hrefForScope } from '#/test/drill-href'
import { KpiTiles } from './kpi-tiles'

const meta = preview.meta({
  component: KpiTiles,
  args: {
    dataset,
    scope: { level: 'portfolio' },
    period: '2026-05',
    locale: 'en-US',
    actions: { hrefForScope, drillTo: fn(), selectPeriod: fn(), showScopeAt: fn() },
  },
  decorators: [
    (Story) => (
      <div className="bg-ground p-4">
        <Story />
      </div>
    ),
  ],
})

export const Portfolio = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('link', { name: 'China' }))
    await expect(args.actions.drillTo).toHaveBeenCalledWith({ level: 'market', marketId: 'cn' })
  },
})

export const Region = meta.story({ args: { scope: { level: 'region', regionId: 'eu' } } })

export const Market = meta.story({ args: { scope: { level: 'market', marketId: 'de' }, period: '2026-03' } })

export const Product = meta.story({
  args: { scope: { level: 'product', marketId: 'de', productId: 'veltrix' } },
})

export const GermanFormat = meta.story({ args: { locale: 'de-DE' } })
