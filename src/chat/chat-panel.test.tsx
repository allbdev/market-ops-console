/**
 * Component tests for the assistant panel, through the real hook and reducer, with a scripted
 * transport in place of the network. Covers every state from the design: streaming, done,
 * stopped, abstain, low confidence and error with retry, plus citation clicks and Esc.
 */
import { act, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import type { ChatContext, ChatEvent } from '#/contract/chat'
import { dataset } from '#/test/dataset'
import { createScriptedTransport, tokensFor } from '#/test/scripted-transport'
import { ChatPanel } from './chat-panel'
import { SUGGESTED_QUESTIONS } from './suggested-questions'
import { CUT_OFF_MESSAGE } from './use-chat-stream'

const GERMANY_VIEW: ChatContext = { scope: { level: 'market', marketId: 'de' }, period: '2026-05' }

function renderPanel({ context }: { context?: ChatContext } = {}) {
  const scripted = createScriptedTransport()
  const onSelectCitation = vi.fn()
  const user = userEvent.setup()
  render(
    <ChatPanel
      dataset={dataset}
      locale="en-US"
      contextLabel={context ? 'Germany, May 2026' : 'Portfolio, May 2026'}
      context={context}
      onSelectCitation={onSelectCitation}
      transport={scripted.transport}
    />,
  )
  return { scripted, onSelectCitation, user }
}

/** Pushes events into the latest channel inside `act`, so React finishes rendering them. */
async function emit(scripted: ReturnType<typeof createScriptedTransport>, ...events: Array<ChatEvent>) {
  await act(async () => {
    for (const event of events) scripted.latest().emit(event)
  })
}

async function ask(user: ReturnType<typeof userEvent.setup>, question: string) {
  await user.type(screen.getByLabelText('Ask about the data'), question)
  await user.click(screen.getByRole('button', { name: 'Ask' }))
}

const GERMANY_DONE: ChatEvent = {
  type: 'done',
  kind: 'normal',
  confidence: 'high',
  citations: [
    { marketId: 'de', period: '2026-03', label: 'Germany, March dip' },
    { marketId: 'atlantis', label: 'Atlantis' },
  ],
}

describe('ChatPanel', () => {
  // On a phone the panel sits below the dashboard, so scrolling it into view on load would
  // jump the whole page past the dashboard.
  it('does not scroll the page when it first renders', () => {
    const scrollIntoView = vi.spyOn(Element.prototype, 'scrollIntoView')
    renderPanel()
    expect(scrollIntoView).not.toHaveBeenCalled()
    scrollIntoView.mockRestore()
  })

  it('sends a suggested question', async () => {
    const { scripted, user } = renderPanel()
    await user.click(screen.getByRole('button', { name: SUGGESTED_QUESTIONS[0] }))
    expect(scripted.latest().question).toBe(SUGGESTED_QUESTIONS[0])
    expect(screen.getByText(SUGGESTED_QUESTIONS[0])).toBeInTheDocument()
  })

  it('moves focus to the asked question after a suggestion, so focus is not lost with the button', async () => {
    // The suggestions disappear once the conversation starts. Focus first fell back to the page
    // (VoiceOver read "web content"), then went to the question box (it read the box's label
    // first). Focus now goes where the content went: the question, then the answer follows it.
    const { user } = renderPanel()
    await user.click(screen.getByRole('button', { name: SUGGESTED_QUESTIONS[0] }))
    const conversation = screen.getByRole('list', { name: 'Conversation' })
    expect(within(conversation).getByText(SUGGESTED_QUESTIONS[0]).closest('p')).toHaveFocus()
  })

  it('keeps focus in the question box after a typed question, ready for a follow-up', async () => {
    const { user } = renderPanel()
    await ask(user, 'Why did Germany dip?')
    expect(screen.getByRole('textbox', { name: 'Ask about the data' })).toHaveFocus()
  })

  it('streams the answer progressively, then shows confidence, evidence and source data', async () => {
    const { scripted, user } = renderPanel()
    await ask(user, 'Why did Germany dip?')

    await emit(scripted, ...tokensFor('Germany fell sharply '))
    const answer = screen.getByRole('article', { name: 'Assistant answer' })
    expect(answer).toHaveAttribute('aria-busy', 'true')
    expect(answer).toHaveTextContent('Germany fell sharply')
    expect(within(answer).getByText('Writing answer')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Ask' })).toBeDisabled()

    await emit(scripted, ...tokensFor('in March.'), GERMANY_DONE)
    expect(answer).toHaveAttribute('aria-busy', 'false')
    expect(within(answer).getByText('High confidence')).toBeInTheDocument()
    expect(within(answer).getByRole('button', { name: /Germany, March dip/ })).toBeInTheDocument()
    expect(within(answer).getByText(/not found in the data: Unknown market "atlantis"/)).toBeInTheDocument()

    const sourceData = screen.getByRole('region', { name: 'Source data for this answer' })
    expect(within(sourceData).getByRole('rowheader', { name: 'Germany, Mar 2026' })).toBeInTheDocument()
    expect(within(sourceData).getByText('-31.0%')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Stop generating/ })).not.toBeInTheDocument()
  })

  it('announces the answer once, when complete, not while streaming', async () => {
    const { scripted, user } = renderPanel()
    await ask(user, 'Why did Germany dip?')
    const liveRegion = document.querySelector('[aria-live="polite"]')

    await emit(scripted, ...tokensFor('Germany fell.'))
    expect(liveRegion).toHaveTextContent('')

    await emit(scripted, GERMANY_DONE)
    await waitFor(() =>
      expect(liveRegion).toHaveTextContent('Answer complete. High confidence. Germany fell.'),
    )
  })

  it('sends the view on screen with the question, and notes it under the question', async () => {
    const { scripted, user } = renderPanel({ context: GERMANY_VIEW })
    await ask(user, 'How is this market doing?')
    expect(scripted.latest().context).toEqual(GERMANY_VIEW)
    expect(screen.getByText('Asked about Germany, May 2026')).toBeInTheDocument()
  })

  it('offers a question about the view first, sent with that view', async () => {
    const { scripted, user } = renderPanel({ context: GERMANY_VIEW })
    const suggestions = screen.getAllByRole('button').map((button) => button.textContent)
    expect(suggestions[0]).toBe('Summarise Germany, May 2026')
    await user.click(screen.getByRole('button', { name: 'Summarise Germany, May 2026' }))
    expect(scripted.latest().question).toBe('Summarise Germany, May 2026')
    expect(scripted.latest().context).toEqual(GERMANY_VIEW)
  })

  it('sends no view and shows no note when the panel has no view', async () => {
    const { scripted, user } = renderPanel()
    expect(screen.queryByRole('button', { name: /^Summarise/ })).not.toBeInTheDocument()
    await ask(user, 'Why did Germany dip?')
    expect(scripted.latest().context).toBeUndefined()
    expect(screen.queryByText(/^Asked about/)).not.toBeInTheDocument()
  })

  it('retries a question about the same view it was first asked about', async () => {
    const { scripted, user } = renderPanel({ context: GERMANY_VIEW })
    await ask(user, 'How is this market doing?')
    await emit(scripted, { type: 'error', message: 'Timed out.' })
    await user.click(screen.getByRole('button', { name: 'Try again' }))
    expect(scripted.channels).toHaveLength(2)
    expect(scripted.latest().context).toEqual(GERMANY_VIEW)
  })

  it('drills into a citation when its chip is clicked', async () => {
    const { scripted, onSelectCitation, user } = renderPanel()
    await ask(user, 'Why did Germany dip?')
    await emit(scripted, ...tokensFor('Germany fell.'), GERMANY_DONE)

    await user.click(screen.getByRole('button', { name: /Germany, March dip/ }))
    expect(onSelectCitation).toHaveBeenCalledWith(
      expect.objectContaining({ scope: { level: 'market', marketId: 'de' }, period: '2026-03' }),
    )
  })

  it('keeps the partial answer when stopped, and aborts the request', async () => {
    const { scripted, user } = renderPanel()
    await ask(user, 'Give me a full summary')
    await emit(scripted, ...tokensFor('Here is the portfolio '))

    await user.click(screen.getByRole('button', { name: /Stop generating/ }))
    expect(scripted.latest().signal.aborted).toBe(true)

    const answer = screen.getByRole('article', { name: 'Assistant answer' })
    expect(answer).toHaveTextContent('Here is the portfolio')
    expect(within(answer).getByText('Stopped, partial answer')).toBeInTheDocument()
    expect(within(answer).getByText(/stopped before it finished/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Ask' })).toBeEnabled()
  })

  it('stops with the Escape key', async () => {
    const { scripted, user } = renderPanel()
    await ask(user, 'Give me a full summary')
    await emit(scripted, ...tokensFor('Here is '))

    await user.keyboard('{Escape}')
    expect(scripted.latest().signal.aborted).toBe(true)
    expect(screen.getByText('Stopped, partial answer')).toBeInTheDocument()
  })

  it('shows an abstention in its own style, with what the data covers', async () => {
    const { scripted, user } = renderPanel()
    await ask(user, 'Will sales grow next year?')
    await emit(scripted, ...tokensFor('I can’t answer that.'), {
      type: 'done',
      kind: 'abstain',
      confidence: 'low',
      citations: [],
    })

    expect(screen.getByText('Can’t answer from this data')).toBeInTheDocument()
    expect(screen.getByText('Data covers Jun 2024 to May 2026')).toBeInTheDocument()
    expect(screen.queryByRole('region', { name: 'Source data for this answer' })).not.toBeInTheDocument()
  })

  it('flags a claim the data contradicts under the answer', async () => {
    const { scripted, user } = renderPanel()
    await ask(user, 'Which markets are at risk?')
    await emit(scripted, ...tokensFor('Three markets stand out as at risk.'), {
      type: 'done',
      kind: 'normal',
      confidence: 'high',
      citations: [{ marketId: 'de' }],
    })

    const note = screen.getByRole('complementary', { name: 'Check against the data' })
    expect(note).toHaveTextContent('The answer names 3 markets, but the dataset flags 6')
  })

  it('shows no data-check note when nothing conflicts', async () => {
    const { scripted, user } = renderPanel()
    await ask(user, 'Why did Germany dip?')
    await emit(scripted, ...tokensFor('Germany fell.'), GERMANY_DONE)
    expect(screen.queryByRole('complementary', { name: 'Check against the data' })).not.toBeInTheDocument()
  })

  it('explains a low-confidence answer', async () => {
    const { scripted, user } = renderPanel()
    await ask(user, 'What is driving the forecast miss?')
    await emit(scripted, ...tokensFor('Mostly Germany.'), {
      type: 'done',
      kind: 'low_confidence',
      confidence: 'low',
      citations: [{ marketId: 'de' }],
    })

    expect(screen.getByText('Low confidence')).toBeInTheDocument()
    expect(screen.getByText(/the data only partly supports this answer/)).toBeInTheDocument()
  })

  it('shows an error with details, and retries the same question in place', async () => {
    const { scripted, user } = renderPanel()
    await ask(user, 'force error')
    await emit(scripted, { type: 'error', message: 'The model service timed out.' })

    expect(screen.getByRole('alert')).toHaveTextContent('The assistant couldn’t answer')
    expect(screen.getByText('The model service timed out.')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Try again' }))
    expect(scripted.channels).toHaveLength(2)
    expect(scripted.latest().question).toBe('force error')

    await emit(scripted, ...tokensFor('Recovered.'), GERMANY_DONE)
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(screen.getAllByRole('article', { name: 'Assistant answer' })).toHaveLength(1)
  })

  it('treats a stream that ends without a final event as cut off', async () => {
    const { scripted, user } = renderPanel()
    await ask(user, 'Why did Germany dip?')
    await emit(scripted, ...tokensFor('Germany '))
    await act(async () => scripted.latest().end())

    expect(screen.getByRole('alert')).toHaveTextContent('The answer stopped partway')
    expect(screen.getByText(CUT_OFF_MESSAGE)).toBeInTheDocument()
  })

  it('asks for a question instead of sending an empty one', async () => {
    const { scripted, user } = renderPanel()
    await user.type(screen.getByLabelText('Ask about the data'), '   ')
    await user.click(screen.getByRole('button', { name: 'Ask' }))

    expect(scripted.channels).toHaveLength(0)
    expect(screen.getByText('Type a question first.')).toBeInTheDocument()
    expect(screen.getByLabelText('Ask about the data')).toHaveAttribute('aria-invalid', 'true')
  })
})
