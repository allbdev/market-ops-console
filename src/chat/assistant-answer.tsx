/**
 * One AI answer in every state it can be in: streaming, done (with its confidence and
 * evidence), low confidence, abstained, stopped, or failed.
 *
 * The answer text sits in the "voice" container (dashed violet, serif, labelled "AI
 * generated"); the numbers it cites sit underneath in the "ledger" card, so AI text and
 * authoritative data are never mixed. When the app finds a claim the data contradicts, a
 * "Check against the data" note follows. Text is rendered as plain text, never as HTML.
 */
import type { ReactNode } from 'react'
import type { Dataset } from '#/contract/dataset'
import { checkAnswerAgainstData } from '#/domain/answer-checks'
import { resolveCitation } from '#/domain/citations'
import type { ResolvedCitation } from '#/domain/citations'
import type { SupportedLocale } from '#/domain/format'
import { cn } from '#/lib/utils'
import { AbstainNotice } from './abstain-notice'
import { AnswerStatusBadge } from './answer-status-badge'
import type { AnswerStatusBadgeVariant } from './answer-status-badge'
import type { Answer } from './chat-reducer'
import { CitationChip } from './citation-chip'
import { DataCheckNote } from './data-check-note'
import { ErrorState } from './error-state'
import { SparkIcon } from './icons'
import { SourceDataCard } from './source-data-card'

export interface AssistantAnswerProps {
  answer: Answer
  dataset: Dataset
  locale: SupportedLocale
  onSelectCitation: (citation: Extract<ResolvedCitation, { status: 'resolved' }>) => void
  /** Sends the question again; offered after a failure or a stop. */
  onRetry: () => void
}

/** The badge to show for an answer that is not an error. */
function badgeVariant(answer: Exclude<Answer, { status: 'error' }>): AnswerStatusBadgeVariant {
  if (answer.status === 'streaming') return 'writing'
  if (answer.status === 'stopped') return 'stopped'
  if (answer.kind === 'abstain') return 'abstain'
  return answer.confidence
}

/** The dashed container that marks text as written by the AI. */
function VoiceContainer({
  variant,
  busy,
  neutral,
  children,
}: {
  variant: AnswerStatusBadgeVariant
  busy: boolean
  /** Abstentions use a quieter container: there is no claim to weigh. */
  neutral: boolean
  children: ReactNode
}) {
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

/** The answer text in the AI's serif voice, with a caret while it is still arriving. */
function AnswerText({
  text,
  streaming,
  truncated,
}: {
  text: string
  streaming: boolean
  truncated: boolean
}) {
  return (
    <p className="font-ai text-[17px] leading-relaxed whitespace-pre-wrap text-ai-ink">
      {text}
      {truncated ? '…' : null}
      {streaming ? (
        <span
          aria-hidden="true"
          className="ml-0.5 inline-block h-[1em] w-0.5 animate-caret bg-ai align-text-bottom"
        />
      ) : null}
    </p>
  )
}

/** The footer note for an answer with no evidence yet, or none at all. */
function Note({ children }: { children: ReactNode }) {
  return <p className="text-xs text-ink-secondary">{children}</p>
}

/** The evidence chips for a finished answer, or a note that there is none. */
function Evidence({
  citations,
  onSelectCitation,
}: {
  citations: Array<ResolvedCitation>
  onSelectCitation: AssistantAnswerProps['onSelectCitation']
}) {
  if (citations.length === 0) {
    return <Note>This answer cites no data, so it can’t be checked against the dashboard.</Note>
  }
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-xs font-semibold text-ink-secondary">
        Evidence used, click to show it on the dashboard
      </span>
      <ul className="flex flex-wrap gap-1.5">
        {citations.map((citation, index) => (
          <li key={index}>
            <CitationChip number={index + 1} citation={citation} onSelect={onSelectCitation} />
          </li>
        ))}
      </ul>
    </div>
  )
}

/**
 * Renders one answer. The wrapper and the voice container stay the same element through
 * every non-error state, so the answer isn't remounted when streaming finishes: a screen
 * reader keeps its place, and nothing flickers.
 */
export function AssistantAnswer({
  answer,
  dataset,
  locale,
  onSelectCitation,
  onRetry,
}: AssistantAnswerProps) {
  if (answer.status === 'error') {
    return <ErrorState message={answer.message} hadPartialAnswer={answer.text.length > 0} onRetry={onRetry} />
  }

  const abstained = answer.status === 'done' && answer.kind === 'abstain'
  const citations =
    answer.status === 'done' && !abstained
      ? answer.citations.map((citation) => resolveCitation(dataset, citation))
      : []
  // Status flags are the dataset's latest judgement, so claims are checked at the latest period.
  const conflicts =
    answer.status === 'done' && !abstained
      ? checkAnswerAgainstData(answer.text, dataset, dataset.meta.latestPeriod)
      : []
  const lowConfidence =
    answer.status === 'done' && (answer.kind === 'low_confidence' || answer.confidence === 'low')

  return (
    <div className="flex flex-col gap-3">
      <VoiceContainer variant={badgeVariant(answer)} busy={answer.status === 'streaming'} neutral={abstained}>
        <AnswerText
          text={answer.text}
          streaming={answer.status === 'streaming'}
          truncated={answer.status === 'stopped' && answer.text.length > 0}
        />

        {answer.status === 'streaming' ? (
          <Note>Evidence and confidence appear when the answer is complete.</Note>
        ) : null}

        {answer.status === 'stopped' ? (
          <>
            <Note>No evidence or confidence: the answer was stopped before it finished.</Note>
            <button
              type="button"
              onClick={onRetry}
              className="self-start rounded-md border border-line-strong bg-surface px-3 py-1.5 text-sm font-semibold text-ink hover:bg-surface-subtle"
            >
              Ask again
            </button>
          </>
        ) : null}

        {abstained ? <AbstainNotice dataset={dataset} locale={locale} /> : null}

        {lowConfidence && !abstained ? (
          <Note>
            <strong className="font-semibold">Why low:</strong> the data only partly supports this answer.
            Treat it as a direction, not an explanation, and check the cited data before acting.
          </Note>
        ) : null}

        {answer.status === 'done' && !abstained ? (
          <Evidence citations={citations} onSelectCitation={onSelectCitation} />
        ) : null}
      </VoiceContainer>

      {citations.length > 0 ? (
        <SourceDataCard citations={citations} dataset={dataset} locale={locale} />
      ) : null}
      <DataCheckNote conflicts={conflicts} />
    </div>
  )
}
