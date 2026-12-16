/** Stories for PageHeading: each drill level, and an earlier month. */
import { expect } from 'storybook/test'
import preview from '../../.storybook/preview'
import { dataset } from '#/test/dataset'
import { PageHeading } from './page-heading'

const meta = preview.meta({
  component: PageHeading,
  args: { dataset, scope: { level: 'portfolio' }, period: '2026-05', locale: 'en-US' },
  decorators: [
    (Story) => (
      <div className="bg-ground p-4">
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

export const MarketInEarlierMonth = meta.story({
  args: { scope: { level: 'market', marketId: 'de' }, period: '2026-03' },
})

export const Product = meta.story({
  args: { scope: { level: 'product', marketId: 'de', productId: 'veltrix' } },
})
