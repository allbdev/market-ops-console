/**
 * ChatComposer: the question box at the bottom of the assistant panel, with Ask, and Stop
 * while an answer streams.
 *
 * Owns the draft and its validation (through the chat request schema, the same contract the
 * server checks), and hands a valid question to `onAsk`. Enter sends, Shift+Enter adds a line,
 * as in most chat tools. Asking is disabled while an answer streams.
 */
import { useId, useRef, useState } from 'react'
import type { FormEvent, KeyboardEvent } from 'react'
import { ChatRequestSchema } from '#/contract/chat'
import { Button } from '#/ui/button'
import { Textarea } from '#/ui/textarea'
import { StopSquareIcon } from './icons'

export interface ChatComposerProps {
  /** True while an answer streams: Ask is disabled and Stop is shown. */
  streaming: boolean
  /** Called with a trimmed, valid question. */
  onAsk: (question: string) => void
  /** Stops the streaming answer. */
  onStop: () => void
}

/** The question form. */
export function ChatComposer({ streaming, onAsk, onStop }: ChatComposerProps) {
  const [draft, setDraft] = useState('')
  const [draftError, setDraftError] = useState<string | null>(null)
  const inputId = useId()
  const errorId = useId()
  const draftRef = useRef<HTMLTextAreaElement>(null)

  const send = () => {
    if (streaming) return
    const parsed = ChatRequestSchema.safeParse({ question: draft })
    if (!parsed.success) {
      setDraftError('Type a question first.')
      return
    }
    setDraftError(null)
    setDraft('')
    onAsk(parsed.data.question)
    // Ask is disabled while the answer streams, and a disabled button drops focus to the page.
    // The question box keeps it instead, ready for a follow-up, however the question was sent.
    draftRef.current?.focus()
  }

  const onSubmit = (event: FormEvent) => {
    event.preventDefault()
    send()
  }

  const onDraftKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      send()
    }
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-2 border-t border-line px-5 py-4">
      {streaming ? (
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={onStop} className="gap-2 text-sm">
            <StopSquareIcon size={12} />
            Stop generating
          </Button>
          <span className="text-xs text-ink-muted">or press Esc</span>
        </div>
      ) : null}
      <label htmlFor={inputId} className="text-xs font-semibold text-ink-secondary">
        Ask about the data
      </label>
      <div className="flex items-end gap-2">
        <Textarea
          ref={draftRef}
          id={inputId}
          rows={2}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={onDraftKeyDown}
          placeholder="For example: compare APAC and Europe on growth"
          aria-invalid={draftError !== null}
          aria-describedby={draftError ? errorId : undefined}
          className="min-w-0 flex-1 rounded-[10px] py-2.5"
        />
        <Button type="submit" size="lg" disabled={streaming} className="rounded-[10px] text-base">
          Ask
        </Button>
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
  )
}
