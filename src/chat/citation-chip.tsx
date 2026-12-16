/**
 * One piece of evidence under an AI answer: a numbered chip that shows the cited data on the
 * dashboard when clicked.
 *
 * A citation that doesn't match the dataset is still listed (hiding it would overstate how
 * well the answer is supported) but can't be clicked, and says why.
 */
import type { ResolvedCitation } from '#/domain/citations'
import { Button } from '#/ui/button'

export interface CitationChipProps {
  /** 1-based position, matching the row in the source data card. */
  number: number
  citation: ResolvedCitation
  /** Called with a resolved citation when the chip is clicked. */
  onSelect: (citation: Extract<ResolvedCitation, { status: 'resolved' }>) => void
}

/** A clickable chip for a resolved citation, or a struck-through label for one that isn't. */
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
    <Button
      variant="outline"
      size="sm"
      onClick={() => onSelect(citation)}
      className="h-auto rounded-sm border-ai-border px-2 py-1 font-normal duration-150 hover:border-ai hover:bg-ai-surface"
    >
      {/* Spoken as "Evidence 1: Germany, Mar 2026, show on the dashboard". Reached by Tab, the
          visible "1 Germany, Mar 2026" alone did not say what the button is. */}
      <span className="sr-only">Evidence</span> <span className="font-bold text-ai tabular">{number}</span>
      <span className="sr-only">:</span> {citation.label}
      <span className="sr-only">, show on the dashboard</span>
    </Button>
  )
}
