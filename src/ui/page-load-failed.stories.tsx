/** Stories for PageLoadFailed: the whole-page state when a route's data didn't load. */
import { expect, fn } from 'storybook/test'
import preview from '../../.storybook/preview'
import { PageLoadFailed } from './page-load-failed'

const meta = preview.meta({
  component: PageLoadFailed,
  args: { what: 'the market data', onRetry: fn() },
})

export const MarketData = meta.story({
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Try again' }))
    await expect(args.onRetry).toHaveBeenCalledTimes(1)
  },
})

export const AlertRules = meta.story({ args: { what: 'the alert rules' } })
