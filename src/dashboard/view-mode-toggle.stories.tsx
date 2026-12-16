/** Stories for ViewModeToggle: each mode chosen. */
import { expect, fn } from 'storybook/test'
import preview from '../../.storybook/preview'
import { ViewModeToggle } from './view-mode-toggle'

const meta = preview.meta({
  component: ViewModeToggle,
  args: { mode: 'executive', onModeChange: fn() },
})

export const Executive = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('radio', { name: 'Analyst' }))
    await expect(args.onModeChange).toHaveBeenCalledWith('analyst')
  },
})

export const Analyst = meta.story({ args: { mode: 'analyst' } })
