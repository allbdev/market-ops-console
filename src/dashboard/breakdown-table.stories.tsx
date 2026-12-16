/** Stories for the breakdown table at each level that has one: regions, markets, products. */
import { expect, fn } from 'storybook/test'
import preview from '../../.storybook/preview'
import { dataset } from '#/test/dataset'
import { hrefForScope } from '#/test/drill-href'
import { BreakdownTable } from './breakdown-table'

const meta = preview.meta({
  component: BreakdownTable,
  args: {
    dataset,
    scope: { level: 'portfolio' },
    period: '2026-05',
    locale: 'en-US',
    actions: { hrefForScope, drillTo: fn(), selectPeriod: fn(), showScopeAt: fn() },
  },
  decorators: [
    (Story) => (
      <div className="w-[760px]">
        <Story />
      </div>
    ),
  ],
})

export const Regions = meta.story({})

export const MarketsOfARegion = meta.story({
  args: { scope: { level: 'region', regionId: 'eu' } },
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('link', { name: 'Spain' }))
    await expect(args.actions.drillTo).toHaveBeenCalledWith({ level: 'market', marketId: 'es' })
  },
})

export const ProductsOfAMarket = meta.story({ args: { scope: { level: 'market', marketId: 'de' } } })
