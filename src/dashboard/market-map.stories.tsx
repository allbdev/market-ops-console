/**
 * Stories for the choropleth: each metric, a drilled-in region (its markets outlined), a
 * period in the past, and the table alternative.
 */
import { expect, fn } from 'storybook/test'
import preview from '../../.storybook/preview'
import { NO_ALERTS } from '#/test/alert-rules'
import { dataset } from '#/test/dataset'
import { hrefForScope } from '#/test/drill-href'
import { MarketMap } from './market-map'

const meta = preview.meta({
  component: MarketMap,
  args: {
    dataset,
    scope: { level: 'portfolio' },
    period: '2026-05',
    metric: 'attainment',
    alerts: NO_ALERTS,
    locale: 'en-US',
    actions: { hrefForScope, drillTo: fn(), selectPeriod: fn(), showScopeAt: fn() },
    onMetricChange: fn(),
  },
  decorators: [
    (Story) => (
      <div className="w-[780px]">
        <Story />
      </div>
    ),
  ],
})

export const Attainment = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    // The map canvas is lazy-loaded. Its chunk can take a few seconds the first time the whole
    // story suite runs in parallel, so wait longer than Testing Library's 1 s default.
    await userEvent.click(
      await canvas.findByRole('link', { name: /^Germany, forecast attainment/ }, { timeout: 10_000 }),
    )
    await expect(args.actions.drillTo).toHaveBeenCalledWith({ level: 'market', marketId: 'de' })
    await userEvent.click(canvas.getByRole('radio', { name: 'Share' }))
    await expect(args.onMetricChange).toHaveBeenCalledWith('share')
  },
})

export const Growth = meta.story({ args: { metric: 'growth' } })

export const Share = meta.story({ args: { metric: 'share' } })

export const RegionInView = meta.story({ args: { scope: { level: 'region', regionId: 'eu' } } })

export const GermanyInMarch = meta.story({
  args: { scope: { level: 'market', marketId: 'de' }, period: '2026-03', metric: 'growth' },
})

export const AsTable = meta.story({
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'View as table' }))
    await expect(canvas.getAllByRole('row')).toHaveLength(14)
  },
})
