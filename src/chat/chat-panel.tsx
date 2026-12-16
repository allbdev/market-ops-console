/**
 * The assistant panel: the conversation, suggested questions, the question box, and Stop.
 *
 * Owns the chat session through `useChatStream`. Talks to the rest of the console through
 * props only: it is told what the user is looking at (`contextLabel`) and reports citation
 * clicks (`onSelectCitation`), which the page turns into a drill-down in the URL.
 *
 * Accessibility: the streaming answer is `aria-busy`, and a polite live region announces each
 * answer once, when it is complete, never token by token. Esc stops a streaming answer.
 */
import { useEffect, useId, useRef, useState } from 'react'
import type { FormEvent, KeyboardEvent } from 'react'
import { ChatRequestSchema } from '#/contract/chat'
import type { Dataset } from '#/contract/dataset'
import type { ResolvedCitation } from '#/domain/citations'
import type { SupportedLocale } from '#/domain/format'
import { answerStatusLabel } from './answer-status-badge'
import { AssistantAnswer } from './assistant-answer'
import type { ChatTransport } from './chat-client'
import type { ChatTurn } from './chat-reducer'
import { SparkIcon, StopSquareIcon } from './icons'
import { SUGGESTED_QUESTIONS } from './suggested-questions'
import { useChatStream } from './use-chat-stream'

export interface ChatPanelProps {
  dataset: Dataset
  locale: SupportedLocale
  /** What the dashboard is showing, e.g. "Germany, Mar 2026". */
  contextLabel: string
  onSelectCitation: (citation: Extract<ResolvedCitation, { status: 'resolved' }>) => void
  /** How questions are sent. Defaults to the real `/api/chat` stream. */
  transport?: ChatTransport
}

/** What the live region says about the latest turn once it has finished. */
function announcementFor(turn: ChatTurn | undefined): string {
  if (!turn) return ''
  const { answer } = turn
  switch (answer.status) {
    case 'streaming':
      return ''
    case 'stopped':
      return 'Answer stopped. The partial answer is kept.'
    case 'error':
      return 'The assistant couldn’t answer.'
    case 'done': {
      const label = answerStatusLabel(answer.kind === 'abstain' ? 'abstain' : answer.confidence)
      return `Answer complete. ${label}. ${answer.text}`
    }
  }
}

export function ChatPanel({ dataset, locale, contextLabel, onSelectCitation, transport }: ChatPanelProps) {
  const { turns, streaming, ask, stop, retry } = useChatStream(transport)
  const [draft, setDraft] = useState('')
  const [draftError, setDraftError] = useState<string | null>(null)
  const conversationEndRef = useRef<HTMLDivElement>(null)
  const inputId = useId()
  const errorId = useId()

  // Esc stops the answer from anywhere on the page, not only from inside the panel.
  useEffect(() => {
    if (!streaming) return
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') stop()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [streaming, stop])

  // Keep the newest text in view while it streams. `block: 'nearest'` avoids jumping the page.
  // Nothing to follow before the first question; scrolling then would, on a phone where the
  // panel sits below the dashboard, jump the page straight past the dashboard on load.
  const latestText = turns.at(-1)?.answer.text
  useEffect(() => {
    if (turns.length === 0) return
    conversationEndRef.current?.scrollIntoView({ block: 'nearest' })
  }, [turns.length, latestText])

  const send = (question: string) => {
    const parsed = ChatRequestSchema.safeParse({ question })
    if (!parsed.success) {
      setDraftError('Type a question first.')
      return
    }
    setDraftError(null)
    setDraft('')
    ask(parsed.data.question)
  }

  const onSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (!streaming) send(draft)
  }

  // Enter sends, Shift+Enter adds a line, as in most chat tools.
  const onDraftKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      if (!streaming) send(draft)
    }
  }

  return (
    <aside aria-label="Assistant" className="flex min-h-0 flex-1 flex-col bg-surface">
      <div className="flex flex-col gap-2 border-b border-line px-5 py-4">
        <h2 className="inline-flex items-center gap-2 text-[15px] font-semibold">
          <span className="text-ai">
            <SparkIcon size={18} />
          </span>
          Assistant
        </h2>
        <p className="flex items-center gap-1.5 text-xs text-ink-secondary">
          <span className="text-ink-muted">Answering about</span>
          <span className="rounded-full border border-line bg-surface-subtle px-2.5 py-0.5">
            {contextLabel}
          </span>
        </p>
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-5 py-5">
        {turns.length === 0 ? (
          <div className="flex flex-col gap-3">
            <p className="font-semibold">Ask a question about the markets you’re looking at.</p>
            <p className="text-sm text-ink-secondary">
              Answers stream in, cite the data they used, and say how sure they are. The assistant only knows
              the dataset.
            </p>
            <p className="text-xs font-semibold text-ink-muted">Try one of these</p>
            <ul className="flex flex-col gap-2">
              {SUGGESTED_QUESTIONS.map((question) => (
                <li key={question}>
                  <button
                    type="button"
                    onClick={() => send(question)}
                    className="w-full rounded-md border border-line bg-surface px-3 py-2 text-left text-sm hover:border-action hover:bg-action-soft"
                  >
                    {question}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <ol aria-label="Conversation" className="flex flex-col gap-4">
            {turns.map((turn) => (
              <li key={turn.id} className="flex flex-col gap-3">
                <p className="max-w-[85%] self-end rounded-[14px_14px_4px_14px] bg-ink px-3.5 py-2.5 text-white">
                  <span className="sr-only">You asked: </span>
                  {turn.question}
                </p>
                <AssistantAnswer
                  answer={turn.answer}
                  dataset={dataset}
                  locale={locale}
                  onSelectCitation={onSelectCitation}
                  onRetry={() => retry(turn.id)}
                />
              </li>
            ))}
          </ol>
        )}
        <div ref={conversationEndRef} />
      </div>

      <div aria-live="polite" className="sr-only">
        {announcementFor(turns.at(-1))}
      </div>

      <form onSubmit={onSubmit} className="flex flex-col gap-2 border-t border-line px-5 py-4">
        {streaming ? (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={stop}
              className="inline-flex items-center gap-2 rounded-md border border-line-strong bg-surface px-3 py-1.5 text-sm font-semibold hover:bg-surface-subtle"
            >
              <StopSquareIcon size={12} />
              Stop generating
            </button>
            <span className="text-xs text-ink-muted">or press Esc</span>
          </div>
        ) : null}
        <label htmlFor={inputId} className="text-xs font-semibold text-ink-secondary">
          Ask about the data
        </label>
        <div className="flex items-end gap-2">
          <textarea
            id={inputId}
            rows={2}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={onDraftKeyDown}
            placeholder="For example: compare APAC and Europe on growth"
            aria-invalid={draftError !== null}
            aria-describedby={draftError ? errorId : undefined}
            className="min-w-0 flex-1 resize-none rounded-[10px] border border-line-strong px-3 py-2.5 text-sm placeholder:text-ink-muted"
          />
          <button
            type="submit"
            disabled={streaming}
            className="h-11 rounded-[10px] bg-action px-4 font-semibold text-white hover:bg-action-hover disabled:cursor-not-allowed disabled:opacity-50"
          >
            Ask
          </button>
        </div>
        {draftError ? (
          <p id={errorId} className="text-xs text-status-off">
            {draftError}
          </p>
        ) : null}
        <p className="text-[11px] text-ink-muted">
          AI answers can be wrong. Check them against the source data.
        </p>
      </form>
    </aside>
  )
}
