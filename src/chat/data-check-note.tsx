/**
 * "Check against the data": lists the claims in an answer that the dataset contradicts.
 *
 * Rendered only when there is at least one conflict. Written by the app, not the AI, so it
 * uses the ledger style (Inter, no violet) in the at-risk amber, as a caution.
 */
import type { AnswerConflict } from '#/domain/answer-checks'
import { AlertIcon } from './icons'

/** An amber aside listing each contradicted claim; renders nothing when there are none. */
export function DataCheckNote({ conflicts }: { conflicts: Array<AnswerConflict> }) {
  if (conflicts.length === 0) return null

  return (
    <aside
      aria-label="Check against the data"
      className="flex gap-2 rounded-lg border border-status-risk/30 bg-status-risk-soft px-3 py-2.5 text-xs text-status-risk-ink"
    >
      <AlertIcon />
      <div className="flex flex-col gap-1">
        <p className="font-semibold">Check against the data</p>
        <ul className="flex flex-col gap-1">
          {conflicts.map((conflict) => (
            <li key={conflict.message}>{conflict.message}</li>
          ))}
        </ul>
      </div>
    </aside>
  )
}
