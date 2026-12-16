/** Stories for UserQuestion: a short and a long question bubble. */
import preview from '../../.storybook/preview'
import { UserQuestion } from './user-question'

const meta = preview.meta({
  component: UserQuestion,
  args: { question: 'Why did Germany dip?' },
  decorators: [
    (Story) => (
      <div className="flex w-[380px] flex-col bg-surface p-5">
        <Story />
      </div>
    ),
  ],
})

export const Short = meta.story({})
export const Long = meta.story({
  args: {
    question:
      'Compare APAC and Europe on growth over the last twelve months, and say which markets drive it.',
  },
})
