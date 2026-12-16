/**
 * The months a replay walks through. Pure: no React, no timers.
 *
 * Replay is this console's "live mode". The dataset is a fixed monthly history, so instead of
 * inventing numbers that tick up on a timer, a replay plays the real months forward one at a
 * time. Every figure on screen during a replay is still a real row from the dataset.
 */
import type { Period } from '#/contract/period'

/** How many months a replay from the latest month covers: one year, so seasonality shows. */
export const REPLAY_MONTHS = 12

/**
 * The months to play, oldest first, ending at the latest month in the data.
 *
 * From the latest month, the replay starts `REPLAY_MONTHS - 1` months earlier (or at the first
 * month, for a short history). From any earlier month, it starts where the user is, so picking
 * a month and pressing Play means "show me what happened since then".
 *
 * @param periods every month in the data, oldest first (`dataset.meta.periods`)
 * @param current the month on screen
 * @returns the months to show in order; empty when `current` isn't in `periods`
 */
export function replayPeriods(periods: ReadonlyArray<Period>, current: Period): Array<Period> {
  const currentIndex = periods.indexOf(current)
  if (currentIndex === -1) return []
  const lastIndex = periods.length - 1
  const startIndex = currentIndex === lastIndex ? Math.max(0, lastIndex - (REPLAY_MONTHS - 1)) : currentIndex
  return periods.slice(startIndex)
}
