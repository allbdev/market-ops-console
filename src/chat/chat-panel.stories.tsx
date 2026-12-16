/**
 * The assistant panel before any question: context, suggested questions and the question box.
 *
 * Only the empty state has a story. The other states send a request to `/api/chat`, and the
 * project has no network mocking set up for Storybook (MSW would provide it), so those states
 * are covered by the `AssistantAnswer` stories and by `chat-panel.test.tsx` instead.
 */
import { expect, fn } from 'storybook/test'
import preview from '../../.storybook/preview'
import { dataset } from '#/test/dataset'
import { ChatPanel } from './chat-panel'

const meta = preview.meta({
  component: ChatPanel,
  args: { dataset, locale: 'en-US', contextLabel: 'Germany, Mar 2026', onSelectCitation: fn() },
  decorators: [
    (Story) => (
      <div className="flex h-[720px] w-[440px] flex-col border border-line">
        <Story />
      </div>
    ),
  ],
})

export const Empty = meta.story({
  play: async ({ canvas, userEvent }) => {
    // Submitting an empty question shows a validation message and sends nothing.
    await userEvent.click(canvas.getByRole('button', { name: 'Ask' }))
    await expect(canvas.getByText('Type a question first.')).toBeInTheDocument()
  },
})
