/**
 * The assistant panel end to end, in every state: empty, streaming, answered, stopped,
 * abstained, failed and retried, and the service being down.
 *
 * Requests to `/api/chat` are answered by MSW with the real server's fixture logic
 * (`test/chat-api-handlers.ts`), so these stories exercise the real fetch, stream parser,
 * reducer and components together. Each `play` function drives the panel like a user would.
 */
import { expect, fn } from 'storybook/test'
import preview from '../../.storybook/preview'
import { chatHandler, chatUnavailableHandler } from '#/test/chat-api-handlers'
import { dataset } from '#/test/dataset'
import { ChatPanel } from './chat-panel'

/** Long enough for an answer to stream in several steps, short enough for a quick test. */
const ANSWER_TIMEOUT = { timeout: 8000 }

const meta = preview.meta({
  component: ChatPanel,
  args: { dataset, locale: 'en-US', contextLabel: 'Portfolio, May 2026', onSelectCitation: fn() },
  beforeEach({ msw }) {
    msw.use(chatHandler())
  },
  decorators: [
    (Story) => (
      <div className="flex h-[760px] w-[440px] flex-col border border-line">
        <Story />
      </div>
    ),
  ],
})

export const Empty = meta.story({})

/** Asking with an empty box shows a validation message and sends nothing. Kept apart from Empty, so Empty shows the clean first screen. */
export const EmptySubmit = meta.story({
  play: async ({ canvas, userEvent }) => {
    // Submitting an empty question shows a validation message and sends nothing.
    await userEvent.click(canvas.getByRole('button', { name: 'Ask' }))
    await expect(canvas.getByText('Type a question first.')).toBeInTheDocument()
  },
})

/**
 * The panel knows the view on screen (Germany, May 2026). The first suggestion is about it, and
 * the answer is a summary computed from the data for that view, citing it.
 */
export const AboutTheView = meta.story({
  args: {
    contextLabel: 'Germany, May 2026',
    context: { scope: { level: 'market', marketId: 'de' }, period: '2026-05' },
  },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Summarise Germany, May 2026' }))
    await expect(canvas.getByText('Asked about Germany, May 2026')).toBeInTheDocument()
    await expect(
      await canvas.findByText(/Germany, May 2026: Revenue was .* 92\.2% of forecast/, {}, ANSWER_TIMEOUT),
    ).toBeInTheDocument()
    await expect(
      await canvas.findByRole(
        'button',
        { name: /^Evidence 1\b.*Germany, May 2026.*show on the dashboard$/ },
        ANSWER_TIMEOUT,
      ),
    ).toBeInTheDocument()
  },
})

export const Streaming = meta.story({
  beforeEach({ msw }) {
    // Slow words, so the answer stays in its streaming state.
    msw.use(chatHandler({ delayMs: 400 }))
  },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(
      canvas.getByRole('button', { name: 'Why did Germany’s revenue dip in March 2026?' }),
    )
    await expect(await canvas.findByText('Writing answer')).toBeInTheDocument()
    await expect(canvas.getByRole('button', { name: /Stop generating/ })).toBeInTheDocument()
    await expect(canvas.getByRole('article', { name: 'Assistant answer' })).toHaveAttribute(
      'aria-busy',
      'true',
    )
  },
})

export const Answered = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(
      canvas.getByRole('button', { name: 'Why did Germany’s revenue dip in March 2026?' }),
    )
    await expect(await canvas.findByText('High confidence', {}, ANSWER_TIMEOUT)).toBeInTheDocument()
    await expect(canvas.getByRole('region', { name: 'Source data for this answer' })).toBeInTheDocument()

    await userEvent.click(canvas.getByRole('button', { name: /Germany, Mar 2026 \(largest dip\)/ }))
    await expect(args.onSelectCitation).toHaveBeenCalledWith(expect.objectContaining({ period: '2026-03' }))
  },
})

export const ContradictedByData = meta.story({
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(
      canvas.getByRole('button', { name: 'Which markets are at risk this quarter, and why?' }),
    )
    const note = await canvas.findByRole('complementary', { name: 'Check against the data' }, ANSWER_TIMEOUT)
    await expect(note).toHaveTextContent('the dataset flags 6')
  },
})

export const Stopped = meta.story({
  beforeEach({ msw }) {
    msw.use(chatHandler({ delayMs: 200 }))
  },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Give me a full summary of the portfolio' }))
    await canvas.findByText(/portfolio at a glance/, {}, ANSWER_TIMEOUT)
    await userEvent.click(canvas.getByRole('button', { name: /Stop generating/ }))
    await expect(canvas.getByText('Stopped, partial answer')).toBeInTheDocument()
    await expect(canvas.getByRole('button', { name: 'Ask again' })).toBeInTheDocument()
  },
})

export const Abstained = meta.story({
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByLabelText('Ask about the data'), 'Will sales grow next year?')
    await userEvent.click(canvas.getByRole('button', { name: 'Ask' }))
    await expect(
      await canvas.findByText('Can’t answer from this data', {}, ANSWER_TIMEOUT),
    ).toBeInTheDocument()
    await expect(canvas.getByText('Data covers Jun 2024 to May 2026')).toBeInTheDocument()
  },
})

export const FailedThenRetried = meta.story({
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByLabelText('Ask about the data'), 'force error')
    await userEvent.click(canvas.getByRole('button', { name: 'Ask' }))
    await expect(await canvas.findByRole('alert', {}, ANSWER_TIMEOUT)).toHaveTextContent(
      'The assistant couldn’t answer',
    )
    // Retrying sends the same question again; the mock fails it again, which is the point.
    await userEvent.click(canvas.getByRole('button', { name: 'Try again' }))
    await expect(await canvas.findByRole('alert', {}, ANSWER_TIMEOUT)).toBeInTheDocument()
  },
})

export const ServiceUnavailable = meta.story({
  beforeEach({ msw }) {
    msw.use(chatUnavailableHandler())
  },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(
      canvas.getByRole('button', { name: 'Why did Germany’s revenue dip in March 2026?' }),
    )
    await expect(
      await canvas.findByText(/unavailable right now \(HTTP 503\)/, {}, ANSWER_TIMEOUT),
    ).toBeInTheDocument()
  },
})
