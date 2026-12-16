/**
 * Stories for AnswerAnnouncer. The region is visually hidden by design, so each story checks
 * what a screen reader would hear instead of showing it.
 */
import { expect, waitFor } from 'storybook/test'
import preview from '../../.storybook/preview'
import { AnswerAnnouncer } from './answer-announcer'

const meta = preview.meta({ component: AnswerAnnouncer, args: { latestTurn: undefined } })

export const Silent = meta.story({
  args: { latestTurn: { id: 'one', question: 'Q', answer: { status: 'streaming', text: 'Germ' } } },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('[aria-live="polite"]')).toHaveTextContent('')
  },
})

export const AnswerComplete = meta.story({
  args: {
    latestTurn: {
      id: 'one',
      question: 'Q',
      answer: { status: 'done', text: 'Germany fell.', kind: 'normal', confidence: 'high', citations: [] },
    },
  },
  play: async ({ canvasElement }) => {
    // The message is released a moment after the answer ends, as a change of its own.
    await waitFor(() =>
      expect(canvasElement.querySelector('[aria-live="polite"]')).toHaveTextContent(
        'Answer complete. High confidence. Germany fell.',
      ),
    )
  },
})
