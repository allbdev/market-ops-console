/**
 * VoiceContainer: the dashed violet box that marks text as written by the AI ("AI generated"),
 * with the answer's status badge in its top row.
 *
 * Part of the "Ledger and voice" design: anything inside this box came from the model; the
 * authoritative numbers sit outside it, in the source data card.
 */
import type { ReactNode } from 'react'
import { cn } from '#/lib/utils'
import { AnswerStatusBadge } from './answer-status-badge'
import type { AnswerStatusBadgeVariant } from './answer-status-badge'
import { SparkIcon } from './icons'

export interface VoiceContainerProps {
  /** The confidence or state shown in the badge. */
  variant: AnswerStatusBadgeVariant
  /** True while the answer is still streaming (sets `aria-busy`). */
  busy: boolean
  /** Abstentions use a quieter grey box: there is no claim to weigh. */
  neutral: boolean
  children: ReactNode
}

/**
 * An `article` named "Assistant answer" holding one AI answer. It stays the same element
 * through streaming and completion, so screen readers keep their place.
 */
export function VoiceContainer({ variant, busy, neutral, children }: VoiceContainerProps) {
  return (
    <article
      aria-label="Assistant answer"
      aria-busy={busy}
      className={cn(
        'flex flex-col gap-3 rounded-lg border border-dashed px-4 py-3.5',
        neutral ? 'border-line-strong bg-surface-subtle' : 'border-ai-border bg-ai-surface',
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-ai uppercase">
          <SparkIcon />
          AI generated
        </span>
        <AnswerStatusBadge variant={variant} />
      </div>
      {children}
    </article>
  )
}
