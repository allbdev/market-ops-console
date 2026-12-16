/**
 * useReplay: plays the dashboard's month forward on a timer, the console's "live mode".
 *
 * Only the period changes. The drill path, mode, compared markets and every other part of the
 * view stay as the user left them, because the replay steps through the same `onStep` callback
 * as the period picker and touches nothing else.
 *
 * Whether a replay is running is ephemeral UI state, so it lives here and not in the URL (see
 * CLAUDE.md, State): a shared link opens on a month, not halfway through an animation.
 */
import { useEffect, useEffectEvent, useState } from 'react'
import type { Period } from '#/contract/period'
import { replayPeriods } from '#/domain/replay'

/** How long each month stays on screen, in milliseconds. Long enough to read a headline figure. */
export const REPLAY_STEP_MS = 1500

export interface UseReplayOptions {
  /** Every month in the data, oldest first. */
  periods: ReadonlyArray<Period>
  /** The month on screen now. */
  period: Period
  /** Shows a month. Called with each month of the replay, in order. */
  onStep: (period: Period) => void
  stepMs?: number
}

/** How the last replay went, for the button's announcement. */
export type ReplayOutcome =
  | { kind: 'none' }
  | { kind: 'playing'; from: Period }
  | { kind: 'finished'; at: Period }
  | { kind: 'paused'; at: Period }

export interface Replay {
  playing: boolean
  outcome: ReplayOutcome
  /** Starts a replay (see `replayPeriods` for where it starts). Does nothing with one month. */
  play: () => void
  /** Stops on the month on screen. */
  pause: () => void
}

interface Run {
  months: ReadonlyArray<Period>
  /** The month the replay last showed. */
  index: number
  /** The month on screen before that step, which the URL may still show for a moment. */
  previous: Period
}

/**
 * Drives a replay. The caller renders the control and passes `period` from the URL.
 *
 * If the month on screen changes to one the replay didn't ask for (the user picked a month, a
 * citation jumped to one, or Back was pressed), the replay stops: the user has taken over.
 */
export function useReplay({ periods, period, onStep, stepMs = REPLAY_STEP_MS }: UseReplayOptions): Replay {
  const [run, setRun] = useState<Run | null>(null)
  const [outcome, setOutcome] = useState<ReplayOutcome>({ kind: 'none' })

  // Adjusting state while rendering (React's pattern for reacting to a prop change): stop as
  // soon as the month on screen is neither the one the replay showed nor the one before it.
  // The one before is allowed because the URL updates a moment after each step.
  if (run !== null && period !== run.months[run.index] && period !== run.previous) {
    setRun(null)
    setOutcome({ kind: 'paused', at: period })
  }

  const step = useEffectEvent((current: Run) => {
    const nextIndex = current.index + 1
    const next = current.months[nextIndex]
    if (next === undefined) return
    onStep(next)
    if (nextIndex === current.months.length - 1) {
      setRun(null)
      setOutcome({ kind: 'finished', at: next })
    } else {
      setRun({ months: current.months, index: nextIndex, previous: current.months[current.index] ?? next })
    }
  })

  useEffect(() => {
    if (run === null) return
    const timer = window.setTimeout(() => step(run), stepMs)
    return () => window.clearTimeout(timer)
  }, [run, stepMs])

  const play = () => {
    const months = replayPeriods(periods, period)
    const first = months[0]
    if (first === undefined || months.length < 2) return
    if (first !== period) onStep(first)
    setRun({ months, index: 0, previous: period })
    setOutcome({ kind: 'playing', from: first })
  }

  const pause = () => {
    if (run === null) return
    setRun(null)
    setOutcome({ kind: 'paused', at: run.months[run.index] ?? period })
  }

  return { playing: run !== null, outcome, play, pause }
}
