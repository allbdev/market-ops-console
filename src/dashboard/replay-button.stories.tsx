/** Stories for ReplayButton: idle, playing, and after a replay finished. */
import { expect, fn } from 'storybook/test'
import preview from '../../.storybook/preview'
import { ReplayButton } from './replay-button'

const meta = preview.meta({
  component: ReplayButton,
  args: { playing: false, outcome: { kind: 'none' }, locale: 'en-US', onPlay: fn(), onPause: fn() },
})

export const Idle = meta.story({})

export const StartsAReplay = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Replay months' }))
    await expect(args.onPlay).toHaveBeenCalledOnce()
  },
})

export const Playing = meta.story({ args: { playing: true, outcome: { kind: 'playing', from: '2025-06' } } })

export const Finished = meta.story({ args: { outcome: { kind: 'finished', at: '2026-05' } } })
