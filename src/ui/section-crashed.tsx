/**
 * SectionCrashed: the fallback for a whole page section (the dashboard or the assistant) that
 * threw while rendering. It says the rest of the console still works and offers a reload of
 * just that section. Used as an `ErrorBoundary` fallback.
 */
import { Button } from './button'

export interface SectionCrashedProps {
  /** The section's name as it reads in a sentence, e.g. "assistant". */
  name: string
  /** Renders the section again. */
  onRetry: () => void
}

/** An alert in place of a crashed section, with a retry. */
export function SectionCrashed({ name, onRetry }: SectionCrashedProps) {
  return (
    <div
      role="alert"
      className="m-4 flex flex-col gap-2 rounded-lg border border-line bg-surface p-4 text-sm"
    >
      <p className="font-semibold">The {name} stopped working.</p>
      <p className="text-ink-secondary">The rest of the console is unaffected.</p>
      <Button size="sm" className="self-start" onClick={onRetry}>
        Reload the {name}
      </Button>
    </div>
  )
}
