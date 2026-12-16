/** Stories for MapMetricToggle: each metric chosen. */
import { expect, fn } from 'storybook/test'
import preview from '../../.storybook/preview'
import { MapMetricToggle } from './map-metric-toggle'

const meta = preview.meta({
  component: MapMetricToggle,
  args: { metric: 'attainment', onMetricChange: fn() },
})

export const Attainment = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('radio', { name: 'Share' }))
    await expect(args.onMetricChange).toHaveBeenCalledWith('share')
  },
})

export const Growth = meta.story({ args: { metric: 'growth' } })

export const Share = meta.story({ args: { metric: 'share' } })
