/**
 * Shown when the assistant fails: what happened in plain words, whether anything was generated,
 * the technical detail on request, and a way to try again.
 *
 * Not styled as AI content: nothing here was written by the model.
 */
import { AlertIcon } from './icons'

export interface ErrorStateProps {
  /** The message from the server or the client, shown under "Technical details". */
  message: string
  /** True when part of an answer arrived before the failure. */
  hadPartialAnswer: boolean
  onRetry: () => void
}

export function ErrorState({ message, hadPartialAnswer, onRetry }: ErrorStateProps) {
  return (
    <div
      role="alert"
      className="flex flex-col gap-2 rounded-lg border border-status-off/40 bg-status-off-soft p-4"
    >
      <p className="inline-flex items-center gap-2 font-semibold text-status-off">
        <AlertIcon />
        The assistant couldn’t answer
      </p>
      <p className="text-sm text-ink-secondary">
        {hadPartialAnswer
          ? 'The answer stopped partway, so it was set aside: an unfinished answer could mislead.'
          : 'Nothing was generated, so there’s nothing to check.'}
      </p>
      <details className="text-xs text-ink-muted">
        <summary className="cursor-pointer">Technical details</summary>
        <p className="mt-1">{message}</p>
      </details>
      <button
        type="button"
        onClick={onRetry}
        className="self-start rounded-md bg-action px-3 py-1.5 text-sm font-semibold text-white hover:bg-action-hover"
      >
        Try again
      </button>
    </div>
  )
}
