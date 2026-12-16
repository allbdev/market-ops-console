/**
 * The assistant panel: the conversation, suggested questions, the question box, and Stop.
 *
 * Owns the chat session through `useChatStream`. Talks to the rest of the console through
 * props only: it is told what the user is looking at (`context` and its `contextLabel`), sends
 * that view with every question so the assistant can answer about it, and reports citation
 * clicks (`onSelectCitation`), which the page turns into a drill-down in the URL.
 *
 * Accessibility: the streaming answer is `aria-busy`, and a polite live region announces each
 * answer once, when it is complete, never token by token. Esc stops a streaming answer.
 */
import { useEffect, useRef } from 'react'
import type { ChatContext } from '#/contract/chat'
import type { Dataset } from '#/contract/dataset'
import type { SupportedLocale } from '#/domain/format'
import { AnswerAnnouncer } from './answer-announcer'
import type { AssistantAnswerProps } from './assistant-answer'
import type { ChatTransport } from './chat-client'
import { ChatComposer } from './chat-composer'
import { ChatEmptyState } from './chat-empty-state'
import { ChatPanelHeader } from './chat-panel-header'
import { Conversation } from './conversation'
import { SUGGESTED_QUESTIONS } from './suggested-questions'
import { useChatStream } from './use-chat-stream'

export interface ChatPanelProps {
  dataset: Dataset
  locale: SupportedLocale
  /** What the dashboard is showing, e.g. "Germany, Mar 2026". */
  contextLabel: string
  /**
   * The same view as data: sent with every question, so "how is this market doing?" is answered
   * about it. Without it the assistant only has its canned answers.
   */
  context?: ChatContext
  /** Called when a resolved citation chip is clicked; the page drills to it. */
  onSelectCitation: AssistantAnswerProps['onSelectCitation']
  /** How questions are sent. Defaults to the real `/api/chat` stream. */
  transport?: ChatTransport
}

/**
 * The whole assistant panel. Composes the header, the empty state or the conversation, the
 * live-region announcer and the composer, and wires them to the chat session.
 */
export function ChatPanel({
  dataset,
  locale,
  contextLabel,
  context,
  onSelectCitation,
  transport,
}: ChatPanelProps) {
  const { turns, streaming, ask: askQuestion, stop, retry } = useChatStream(transport)
  // Every question carries the view on screen when it was asked.
  const ask = (question: string) =>
    askQuestion(question, context ? { context, label: contextLabel } : undefined)
  // With a view to talk about, the first suggestion is about it.
  const suggestions = context ? [`Summarise ${contextLabel}`, ...SUGGESTED_QUESTIONS] : SUGGESTED_QUESTIONS
  const conversationEndRef = useRef<HTMLDivElement>(null)
  const latestQuestionRef = useRef<HTMLParagraphElement>(null)
  const focusQuestionOnRender = useRef(false)

  // A suggested question removes the suggestions, and with them the button that had focus.
  // Focus would fall back to the page (VoiceOver said "web content"), so it moves to where the
  // content went: the question just asked. A screen reader reads the question, then the answer
  // when it is announced. The question only exists after the next render, hence the effect.
  const askSuggested = (question: string) => {
    focusQuestionOnRender.current = true
    ask(question)
  }
  useEffect(() => {
    if (!focusQuestionOnRender.current) return
    focusQuestionOnRender.current = false
    latestQuestionRef.current?.focus()
  }, [turns.length])

  // Esc stops the answer from anywhere on the page, not only from inside the panel.
  useEffect(() => {
    if (!streaming) return
    const onKeyDown = (event: KeyboardEvent) => {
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

  return (
    <aside aria-label="Assistant" className="flex min-h-0 flex-1 flex-col bg-surface">
      <ChatPanelHeader contextLabel={contextLabel} />

      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-5 py-5">
        {turns.length === 0 ? (
          <ChatEmptyState onAsk={askSuggested} questions={suggestions} />
        ) : (
          <Conversation
            turns={turns}
            dataset={dataset}
            locale={locale}
            onSelectCitation={onSelectCitation}
            onRetry={retry}
            latestQuestionRef={latestQuestionRef}
          />
        )}
        <div ref={conversationEndRef} />
      </div>

      <AnswerAnnouncer latestTurn={turns.at(-1)} />
      <ChatComposer streaming={streaming} onAsk={ask} onStop={stop} />
    </aside>
  )
}
