/**
 * One piece of evidence under an AI answer: a numbered chip that shows the cited data on the
 * dashboard when clicked.
 *
 * A citation that doesn't match the dataset is still listed (hiding it would overstate how
 * well the answer is supported) but can't be clicked, and says why.
 */
import type { ResolvedCitation } from '#/domain/citations'

export interface CitationChipProps {
  /** 1-based position, matching the row in the source data card. */
  number: number
  citation: ResolvedCitation
  /** Called with a resolved citation when the chip is clicked. */
  onSelect: (citation: Extract<ResolvedCitation, { status: 'resolved' }>) => void
}

export function CitationChip({ number, citation, onSelect }: CitationChipProps) {
  if (citation.status === 'unresolved') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-sm border border-dashed border-line-strong bg-surface px-2 py-1 text-xs text-ink-muted">
        <span className="font-bold tabular">{number}</span>
        <span className="line-through decoration-ink-muted/60">{citation.label}</span>
        <span>(not found in the data: {citation.reason})</span>
      </span>
    )
  }

  return (
    <button
      type="button"
      onClick={() => onSelect(citation)}
      className="inline-flex items-center gap-1.5 rounded-sm border border-ai-border bg-surface px-2 py-1 text-xs text-ink transition-colors duration-150 hover:border-ai hover:bg-ai-surface"
    >
      <span className="font-bold text-ai tabular">{number}</span>
      {citation.label}
      <span className="sr-only">, show on the dashboard</span>
    </button>
  )
}
