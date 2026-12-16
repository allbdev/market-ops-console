/** Stories for AttentionTile: the portfolio count, a market now, and a market in an earlier month. */
import { expect } from 'storybook/test'
import preview from '../../.storybook/preview'
import { dataset } from '#/test/dataset'
import { AttentionTile } from './attention-tile'

const meta = preview.meta({
  component: AttentionTile,
  args: { dataset, scope: { level: 'portfolio' }, period: '2026-05', locale: 'en-US' },
  decorators: [
    (Story) => (
      <dl className="w-[260px] bg-ground p-4">
        <Story />
      </dl>
    ),
  ],
})

export const PortfolioCount = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Markets needing attention')).toBeInTheDocument()
  },
})

export const MarketStatus = meta.story({ args: { scope: { level: 'market', marketId: 'de' } } })

export const MarketInEarlierMonth = meta.story({
  args: { scope: { level: 'market', marketId: 'de' }, period: '2026-04' },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Germany status, as of May 2026')).toBeInTheDocument()
  },
})

export const MarketOnTrack = meta.story({ args: { scope: { level: 'market', marketId: 'cn' } } })
