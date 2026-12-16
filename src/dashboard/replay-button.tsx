/**
 * ReplayButton: the Play and Pause control for the month replay (see `useReplay`), beside the
 * period picker in the top bar.
 *
 * Presentational: the route owns the replay and passes its state in. The button keeps its place
 * and only changes its label, so keyboard focus stays on it between Play and Pause. It is an
 * icon button because the top bar is full at laptop widths; its name is in `aria-label`, and
 * the same words show as a tooltip.
 *
 * A hidden status line says when a replay starts and how it ended. It says nothing per month:
 * the dashboard's own "Showing ..." announcement is held back during a replay (see
 * ViewAnnouncer), so a screen reader hears two short sentences instead of twelve.
 */
import type { Period } from '#/contract/period'
import { formatPeriod } from '#/domain/format'
import type { SupportedLocale } from '#/domain/format'
import { Button } from '#/ui/button'
import type { ReplayOutcome } from './use-replay'

export interface ReplayButtonProps {
  playing: boolean
  outcome: ReplayOutcome
  locale: SupportedLocale
  onPlay: () => void
  onPause: () => void
}

/** What the status line says for an outcome; empty before the first replay. */
export function replayAnnouncement(outcome: ReplayOutcome, locale: SupportedLocale): string {
  const month = (period: Period) => formatPeriod(period, locale, 'long')
  switch (outcome.kind) {
    case 'none':
      return ''
    case 'playing':
      return `Replaying month by month from ${month(outcome.from)}.`
    case 'finished':
      return `Replay finished at ${month(outcome.at)}.`
    case 'paused':
      return `Replay paused at ${month(outcome.at)}.`
  }
}

/** "Replay months" while idle, "Pause replay" while playing, with a status line for screen readers. */
export function ReplayButton({ playing, outcome, locale, onPlay, onPause }: ReplayButtonProps) {
  return (
    <>
      <Button
        variant="outline"
        className="size-10 px-0"
        onClick={playing ? onPause : onPlay}
        aria-label={playing ? 'Pause replay' : 'Replay months'}
        title={playing ? 'Pause replay' : 'Replay months'}
      >
        {playing ? <PauseIcon /> : <PlayIcon />}
      </Button>
      <div role="status" aria-live="polite" aria-atomic="true" className="sr-only">
        {replayAnnouncement(outcome, locale)}
      </div>
    </>
  )
}

function PlayIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M7 4.5v15a1 1 0 0 0 1.5.86l12.5-7.5a1 1 0 0 0 0-1.72L8.5 3.64A1 1 0 0 0 7 4.5Z" />
    </svg>
  )
}

function PauseIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <rect x="6" y="4" width="4" height="16" rx="1" />
      <rect x="14" y="4" width="4" height="16" rx="1" />
    </svg>
  )
}
