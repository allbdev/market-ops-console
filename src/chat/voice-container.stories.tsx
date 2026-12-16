/** Stories for VoiceContainer: the AI box in its normal, streaming and neutral (abstain) looks. */
import { expect } from 'storybook/test'
import preview from '../../.storybook/preview'
import { AnswerText } from './answer-text'
import { VoiceContainer } from './voice-container'

const meta = preview.meta({
  component: VoiceContainer,
  args: {
    variant: 'high',
    busy: false,
    neutral: false,
    children: (
      <AnswerText
        text="Germany fell 27% in March, the largest dip in the portfolio."
        streaming={false}
        truncated={false}
      />
    ),
  },
  decorators: [
    (Story) => (
      <div className="max-w-[420px] bg-surface p-5">
        <Story />
      </div>
    ),
  ],
})

export const Answered = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('article', { name: 'Assistant answer' })).toHaveTextContent('AI generated')
  },
})

export const Streaming = meta.story({
  args: {
    variant: 'writing',
    busy: true,
    children: <AnswerText text="Germany fell 27% in" streaming truncated={false} />,
  },
})

export const Neutral = meta.story({
  args: {
    variant: 'abstain',
    neutral: true,
    children: <AnswerText text="I can’t answer that from this data." streaming={false} truncated={false} />,
  },
})
