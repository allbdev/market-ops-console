/** Stories for the drill path: at the top, and four levels deep. */
import { expect, fn } from 'storybook/test'
import preview from '../../.storybook/preview'
import { dataset } from '#/test/dataset'
import { hrefForScope } from '#/test/drill-href'
import { Breadcrumb } from './breadcrumb'

const meta = preview.meta({
  component: Breadcrumb,
  args: {
    dataset,
    scope: { level: 'portfolio' },
    actions: { hrefForScope, drillTo: fn(), selectPeriod: fn(), showScopeAt: fn() },
  },
})

export const Portfolio = meta.story({})

export const Product = meta.story({
  args: { scope: { level: 'product', marketId: 'de', productId: 'veltrix' } },
  play: async ({ canvas, userEvent, args }) => {
    await expect(canvas.getByText('Veltrix')).toHaveAttribute('aria-current', 'page')
    await userEvent.click(canvas.getByRole('link', { name: 'Europe' }))
    await expect(args.actions.drillTo).toHaveBeenCalledWith({ level: 'region', regionId: 'eu' })
  },
})
