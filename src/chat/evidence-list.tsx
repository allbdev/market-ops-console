/**
 * EvidenceList: the numbered citation chips under a finished answer, or a note that the answer
 * cites nothing (and so can't be checked against the dashboard).
 */
import type { ResolvedCitation } from '#/domain/citations'
import { AnswerNote } from './answer-note'
import { CitationChip } from './citation-chip'
import type { CitationChipProps } from './citation-chip'

export interface EvidenceListProps {
  /** The answer's citations, already resolved against the dataset, in the order cited. */
  citations: Array<ResolvedCitation>
  /** Called when a resolved chip is clicked, to show that data on the dashboard. */
  onSelectCitation: CitationChipProps['onSelect']
}

/** The evidence for one answer. Numbers match the rows of the source data card. */
export function EvidenceList({ citations, onSelectCitation }: EvidenceListProps) {
  if (citations.length === 0) {
    return <AnswerNote>This answer cites no data, so it can’t be checked against the dashboard.</AnswerNote>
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
