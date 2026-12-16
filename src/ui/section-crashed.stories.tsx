/** Stories for SectionCrashed: the fallback for a crashed page section. */
import { expect, fn } from 'storybook/test'
import preview from '../../.storybook/preview'
import { SectionCrashed } from './section-crashed'

const meta = preview.meta({
  component: SectionCrashed,
  args: { name: 'assistant', onRetry: fn() },
})

export const Assistant = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Reload the assistant' }))
    await expect(args.onRetry).toHaveBeenCalledOnce()
  },
})

export const Dashboard = meta.story({ args: { name: 'dashboard' } })
