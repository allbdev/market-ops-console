/** Stories for ChatComposer: ready, streaming (with Stop), and an empty question rejected. */
import { expect, fn } from 'storybook/test'
import preview from '../../.storybook/preview'
import { ChatComposer } from './chat-composer'

const meta = preview.meta({
  component: ChatComposer,
  args: { streaming: false, onAsk: fn(), onStop: fn() },
  decorators: [
    (Story) => (
      <div className="w-[380px] bg-surface">
        <Story />
      </div>
    ),
  ],
})

export const Ready = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.type(canvas.getByLabelText('Ask about the data'), 'Why did Germany dip?{Enter}')
    await expect(args.onAsk).toHaveBeenCalledWith('Why did Germany dip?')
  },
})

export const Streaming = meta.story({
  args: { streaming: true },
  play: async ({ canvas, userEvent, args }) => {
    await expect(canvas.getByRole('button', { name: 'Ask' })).toBeDisabled()
    await userEvent.click(canvas.getByRole('button', { name: /Stop generating/ }))
    await expect(args.onStop).toHaveBeenCalled()
  },
})

export const EmptyQuestion = meta.story({
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Ask' }))
    await expect(canvas.getByText('Type a question first.')).toBeInTheDocument()
  },
})
