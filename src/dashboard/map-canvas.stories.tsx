/** Stories for MapCanvas: each metric, and a region in view with its markets outlined. */
import { expect, fn } from 'storybook/test'
import preview from '../../.storybook/preview'
import { NO_ALERTS, seedAlerts } from '#/test/alert-rules'
import { dataset } from '#/test/dataset'
import { hrefForScope } from '#/test/drill-href'
import { MapCanvas } from './map-canvas'

const meta = preview.meta({
  component: MapCanvas,
  args: {
    dataset,
    scope: { level: 'portfolio' },
    period: '2026-05',
    metric: 'attainment',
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

export const Attainment = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('link', { name: /^Germany, forecast attainment/ }))
    await expect(args.actions.drillTo).toHaveBeenCalledWith({ level: 'market', marketId: 'de' })
  },
})

export const Growth = meta.story({ args: { metric: 'growth' } })

export const Share = meta.story({ args: { metric: 'share' } })

export const RegionInView = meta.story({ args: { scope: { level: 'region', regionId: 'latam' } } })

export const WithAlerts = meta.story({
  args: { alerts: seedAlerts() },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('link', { name: /^Spain,.*alert: Shrinking markets\./ }),
    ).toBeInTheDocument()
    await expect(canvas.getByText('Alert rule matched')).toBeInTheDocument()
  },
})
