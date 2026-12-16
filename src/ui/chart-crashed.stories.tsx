/** Stories for ChartCrashed: the fallback a chart card shows after a crash. */
import { expect, fn } from 'storybook/test'
import preview from '../../.storybook/preview'
import { ChartCrashed } from './chart-crashed'

const meta = preview.meta({
  component: ChartCrashed,
  args: { onShowTable: fn(), onRetry: fn() },
})

export const Default = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Show the table' }))
    await expect(args.onShowTable).toHaveBeenCalledOnce()
  },
})
