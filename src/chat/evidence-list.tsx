/**
 * EvidenceList: the numbered citation chips under a finished answer, or a note that the answer
 * cites nothing (and so can't be checked against the dashboard).
 */
import { useId } from 'react'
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
  const headingId = useId()
  if (citations.length === 0) {
    return <AnswerNote>This answer cites no data, so it can’t be checked against the dashboard.</AnswerNote>
  }
  return (
    <div className="flex flex-col gap-1.5">
      <span id={headingId} className="text-xs font-semibold text-ink-secondary">
        Evidence used. Select one to show it on the dashboard
      </span>
      {/* Named by the heading: Tab lands on the first chip, and a screen reader can then say
          what the list is ("Evidence used…, list, 3 items") before reading the chip. */}
      <ul aria-labelledby={headingId} className="flex flex-wrap gap-1.5">
        {citations.map((citation, index) => (
          <li key={index}>
            <CitationChip number={index + 1} citation={citation} onSelect={onSelectCitation} />
          </li>
        ))}
      </ul>
    </div>
  )
}
