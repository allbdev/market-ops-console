/**
 * The answer status badge in each variant. Each pairs an icon, a word and a colour.
 */
import preview from '../../.storybook/preview'
import { AnswerStatusBadge } from './answer-status-badge'

const meta = preview.meta({
  component: AnswerStatusBadge,
  args: { variant: 'high' },
})

export const High = meta.story({ args: { variant: 'high' } })
export const Medium = meta.story({ args: { variant: 'medium' } })
export const Low = meta.story({ args: { variant: 'low' } })
export const Abstain = meta.story({ args: { variant: 'abstain' } })
export const Stopped = meta.story({ args: { variant: 'stopped' } })
export const Writing = meta.story({ args: { variant: 'writing' } })

export const AllVariants = meta.story({
  render: () => (
    <div className="flex flex-wrap gap-2 bg-ai-surface p-4">
      <AnswerStatusBadge variant="high" />
      <AnswerStatusBadge variant="medium" />
      <AnswerStatusBadge variant="low" />
      <AnswerStatusBadge variant="abstain" />
      <AnswerStatusBadge variant="stopped" />
      <AnswerStatusBadge variant="writing" />
    </div>
  ),
})
