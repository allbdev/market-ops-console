/**
 * AnswerNote: a small line of guidance under an AI answer, written by the app (not the AI):
 * why there is no evidence yet, why confidence is low, and similar.
 */
import type { ReactNode } from 'react'

/** A short muted note inside the answer's voice container. */
export function AnswerNote({ children }: { children: ReactNode }) {
  return <p className="text-xs text-ink-secondary">{children}</p>
}
