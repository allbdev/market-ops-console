/**
 * One AI answer in every state it can be in: streaming, done (with its confidence and
 * evidence), low confidence, abstained, stopped, or failed.
 *
 * The answer text sits in the "voice" container (dashed violet, serif, labelled "AI
 * generated"); the numbers it cites sit underneath in the "ledger" card, so AI text and
 * authoritative data are never mixed. When the app finds a claim the data contradicts, a
 * "Check against the data" note follows. Text is rendered as plain text, never as HTML.
 */
import type { Dataset } from '#/contract/dataset'
import { checkAnswerAgainstData } from '#/domain/answer-checks'
import { resolveCitation } from '#/domain/citations'
import type { SupportedLocale } from '#/domain/format'
import { Button } from '#/ui/button'
import { AbstainNotice } from './abstain-notice'
import { AnswerNote } from './answer-note'
import type { AnswerStatusBadgeVariant } from './answer-status-badge'
import { AnswerText } from './answer-text'
import type { Answer } from './chat-reducer'
import type { CitationChipProps } from './citation-chip'
import { DataCheckNote } from './data-check-note'
import { ErrorState } from './error-state'
import { EvidenceList } from './evidence-list'
import { SourceDataCard } from './source-data-card'
import { VoiceContainer } from './voice-container'

export interface AssistantAnswerProps {
  answer: Answer
  dataset: Dataset
  locale: SupportedLocale
  /** Called when a resolved citation chip is clicked. */
  onSelectCitation: CitationChipProps['onSelect']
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
          <AnswerNote>Evidence and confidence appear when the answer is complete.</AnswerNote>
        ) : null}

        {answer.status === 'stopped' ? (
          <>
            <AnswerNote>No evidence or confidence: the answer was stopped before it finished.</AnswerNote>
            <Button variant="outline" size="sm" onClick={onRetry} className="self-start text-sm">
              Ask again
            </Button>
          </>
        ) : null}

        {abstained ? <AbstainNotice dataset={dataset} locale={locale} /> : null}

        {lowConfidence && !abstained ? (
          <AnswerNote>
            <strong className="font-semibold">Why low:</strong> the data only partly supports this answer.
            Treat it as a direction, not an explanation, and check the cited data before acting.
          </AnswerNote>
        ) : null}

        {answer.status === 'done' && !abstained ? (
          <EvidenceList citations={citations} onSelectCitation={onSelectCitation} />
        ) : null}
      </VoiceContainer>

      {citations.length > 0 ? (
        <SourceDataCard citations={citations} dataset={dataset} locale={locale} />
      ) : null}
      <DataCheckNote conflicts={conflicts} />
    </div>
  )
}
