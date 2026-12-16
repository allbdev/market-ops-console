/** Stories for CompareLegend: four markets, and a single market that can't be removed. */
import { expect, fn } from 'storybook/test'
import preview from '../../.storybook/preview'
import { CompareLegend } from './compare-legend'

const meta = preview.meta({
  component: CompareLegend,
  args: {
    entries: [
      { marketId: 'de', name: 'Germany' },
      { marketId: 'gb', name: 'United Kingdom' },
      { marketId: 'fr', name: 'France' },
      { marketId: 'it', name: 'Italy' },
    ],
    onRemove: fn(),
  },
})

export const FourMarkets = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Remove Italy from the comparison' }))
    await expect(args.onRemove).toHaveBeenCalledWith('it')
  },
})

export const SingleMarket = meta.story({
  args: { entries: [{ marketId: 'de', name: 'Germany' }] },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Remove Germany from the comparison' })).toBeDisabled()
  },
})
