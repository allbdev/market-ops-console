/** Stories for AnswerText: finished, streaming (with caret) and stopped (with ellipsis). */
import preview from '../../.storybook/preview'
import { AnswerText } from './answer-text'

const TEXT = 'Germany fell 27% in March versus February, the largest dip in the portfolio.'

const meta = preview.meta({
  component: AnswerText,
  args: { text: TEXT, streaming: false, truncated: false },
  decorators: [
    (Story) => (
      <div className="max-w-[420px] bg-ai-surface p-5">
        <Story />
      </div>
    ),
  ],
})

export const Finished = meta.story({})
export const Streaming = meta.story({ args: { text: TEXT.slice(0, 30), streaming: true } })
export const Stopped = meta.story({ args: { text: TEXT.slice(0, 40), truncated: true } })
