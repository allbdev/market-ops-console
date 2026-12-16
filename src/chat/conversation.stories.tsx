/** Stories for Conversation: a finished exchange, and one still streaming. */
import { expect, fn } from 'storybook/test'
import preview from '../../.storybook/preview'
import { dataset } from '#/test/dataset'
import { Conversation } from './conversation'

const meta = preview.meta({
  component: Conversation,
  args: { dataset, locale: 'en-US', onSelectCitation: fn(), onRetry: fn(), turns: [] },
  decorators: [
    (Story) => (
      <div className="w-[400px] bg-surface p-5">
        <Story />
      </div>
    ),
  ],
})

export const TwoTurns = meta.story({
  args: {
    turns: [
      {
        id: 'one',
        question: 'Why did Germany dip?',
        answer: {
          status: 'done',
          text: 'Germany fell 27% in March versus February.',
          kind: 'normal',
          confidence: 'high',
          citations: [{ marketId: 'de', period: '2026-03', label: 'Germany, Mar 2026' }],
        },
      },
      { id: 'two', question: 'And Spain?', answer: { status: 'streaming', text: 'Spain held up better' } },
    ],
  },
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole('article', { name: 'Assistant answer' })).toHaveLength(2)
  },
})
