/**
 * Every state an AI answer can be in, with real fixture text and real citations resolved
 * against the dataset. These double as the visual and accessibility tests for the trust
 * surfaces: confidence, evidence, source data, abstain, stopped and error.
 */
import { expect, fn } from 'storybook/test'
import preview from '../../.storybook/preview'
import fixtures from '#/data/fixtures.json'
import { dataset } from '#/test/dataset'
import { AssistantAnswer } from './assistant-answer'

const fixture = (id: string) => {
  const found = fixtures.fixtures.find((candidate) => candidate.id === id)
  if (!found) throw new Error(`Unknown fixture ${id}`)
  return found.answer
}

const germany = fixture('germany-dip')
const summary = fixture('summary-long')

const meta = preview.meta({
  component: AssistantAnswer,
  args: { dataset, locale: 'en-US', onSelectCitation: fn(), onRetry: fn() },
  decorators: [
    (Story) => (
      <div className="max-w-[420px] bg-surface p-5">
        <Story />
      </div>
    ),
  ],
})

export const Streaming = meta.story({
  args: { answer: { status: 'streaming', text: germany.text.slice(0, 140) } },
})

export const HighConfidence = meta.story({
  args: {
    answer: {
      status: 'done',
      text: germany.text,
      kind: 'normal',
      confidence: 'high',
      citations: germany.citations,
    },
  },
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('button', { name: /Germany, Mar 2026 \(largest dip\)/ }))
    await expect(args.onSelectCitation).toHaveBeenCalledWith(expect.objectContaining({ period: '2026-03' }))
  },
})

export const MediumConfidence = meta.story({
  args: {
    answer: {
      status: 'done',
      text: fixture('apac-vs-europe').text,
      kind: 'normal',
      confidence: 'medium',
      citations: fixture('apac-vs-europe').citations,
    },
  },
})

export const LowConfidence = meta.story({
  args: {
    answer: {
      status: 'done',
      text: fixture('forecast-miss').text,
      kind: 'low_confidence',
      confidence: 'low',
      citations: fixture('forecast-miss').citations,
    },
  },
})

export const Abstain = meta.story({
  args: {
    answer: {
      status: 'done',
      text: fixture('next-year').text,
      kind: 'abstain',
      confidence: 'low',
      citations: [],
    },
  },
})

/** The at-risk answer names 3 markets; the data flags 6, so the app adds a note. */
export const ContradictedByData = meta.story({
  args: {
    answer: {
      status: 'done',
      text: fixture('at-risk').text,
      kind: 'normal',
      confidence: 'high',
      citations: fixture('at-risk').citations,
    },
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('complementary', { name: 'Check against the data' })).toHaveTextContent(
      'the dataset flags 6',
    )
  },
})

export const UnresolvedCitation = meta.story({
  args: {
    answer: {
      status: 'done',
      text: germany.text,
      kind: 'normal',
      confidence: 'high',
      citations: [...germany.citations, { marketId: 'atlantis', label: 'Atlantis, May 2026' }],
    },
  },
})

export const Stopped = meta.story({
  args: { answer: { status: 'stopped', text: summary.text.slice(0, 260) } },
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Ask again' }))
    await expect(args.onRetry).toHaveBeenCalled()
  },
})

export const ErrorState = meta.story({
  name: 'Error',
  args: {
    answer: {
      status: 'error',
      text: '',
      message: 'Simulated upstream failure: the model service timed out.',
    },
  },
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Try again' }))
    await expect(args.onRetry).toHaveBeenCalled()
  },
})
