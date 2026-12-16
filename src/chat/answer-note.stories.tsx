/** Stories for AnswerNote: a plain note and one with an emphasised lead. */
import preview from '../../.storybook/preview'
import { AnswerNote } from './answer-note'

const meta = preview.meta({
  component: AnswerNote,
  args: { children: 'Evidence and confidence appear when the answer is complete.' },
})

export const Plain = meta.story({})

export const WithLead = meta.story({
  args: {
    children: (
      <>
        <strong className="font-semibold">Why low:</strong> the data only partly supports this answer.
      </>
    ),
  },
})
