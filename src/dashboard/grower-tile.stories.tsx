/** Stories for GrowerTile: the portfolio's strongest market, a market's strongest product, a product. */
import { expect, fn } from 'storybook/test'
import preview from '../../.storybook/preview'
import { dataset } from '#/test/dataset'
import { hrefForScope } from '#/test/drill-href'
import { GrowerTile } from './grower-tile'

const meta = preview.meta({
  component: GrowerTile,
  args: {
    dataset,
    scope: { level: 'portfolio' },
    period: '2026-05',
    locale: 'en-US',
    actions: { hrefForScope, drillTo: fn(), selectPeriod: fn(), showScopeAt: fn() },
  },
  decorators: [
    (Story) => (
      <dl className="w-[260px] bg-ground p-4">
        <Story />
      </dl>
    ),
  ],
})

export const StrongestMarket = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('link', { name: 'China' }))
    await expect(args.actions.drillTo).toHaveBeenCalledWith({ level: 'market', marketId: 'cn' })
  },
})

export const StrongestProduct = meta.story({ args: { scope: { level: 'market', marketId: 'de' } } })

export const ProductChange = meta.story({
  args: { scope: { level: 'product', marketId: 'de', productId: 'veltrix' } },
})
