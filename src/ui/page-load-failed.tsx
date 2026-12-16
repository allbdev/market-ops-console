/**
 * PageLoadFailed: the whole-page error state, shown when a route's data couldn't be loaded
 * (the dataset or the alert rules request failed). Used as a route's `errorComponent`; render
 * crashes inside a loaded page are caught closer, by the panel and chart boundaries.
 */
import { Button } from './button'

export interface PageLoadFailedProps {
  /** What couldn't be loaded, as it reads in a sentence, e.g. "the market data". */
  what: string
  /** Loads the page again. */
  onRetry: () => void
}

/** A centred alert saying the page's data didn't load, with a Try again button. */
export function PageLoadFailed({ what, onRetry }: PageLoadFailedProps) {
  return (
    <div className="flex min-h-[60vh] items-center justify-center p-6">
      <div
        role="alert"
        className="flex max-w-md flex-col gap-2 rounded-xl border border-line bg-surface p-5 text-sm"
      >
        <h1 className="font-display text-lg font-semibold">Couldn’t load {what}</h1>
        <p className="text-ink-secondary">
          The server didn’t answer as expected. Nothing was changed. Check your connection and try again.
        </p>
        <Button className="self-start" onClick={onRetry}>
          Try again
        </Button>
      </div>
    </div>
  )
}
