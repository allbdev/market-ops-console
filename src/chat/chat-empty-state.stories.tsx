/** Stories for ChatEmptyState: the suggested questions before the first question. */
import { expect, fn } from 'storybook/test'
import preview from '../../.storybook/preview'
import { ChatEmptyState } from './chat-empty-state'
import { SUGGESTED_QUESTIONS } from './suggested-questions'

const meta = preview.meta({
  component: ChatEmptyState,
  args: { onAsk: fn() },
  decorators: [
    (Story) => (
      <div className="w-[380px] bg-surface p-5">
        <Story />
      </div>
    ),
  ],
})

export const Default = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    const [first] = SUGGESTED_QUESTIONS
    await userEvent.click(canvas.getByRole('button', { name: first }))
    await expect(args.onAsk).toHaveBeenCalledWith(first)
  },
})
