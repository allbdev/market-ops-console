/**
 * Shown under an answer where the assistant declined because the data can't answer the
 * question (for example a forecast beyond the dataset). States what the data does cover, so
 * the user knows what they can ask instead.
 */
import type { Dataset } from '#/contract/dataset'
import { formatPeriod } from '#/domain/format'
import type { SupportedLocale } from '#/domain/format'
import { CalendarIcon } from './icons'

/** A small line stating the period range the dataset covers. */
export function AbstainNotice({ dataset, locale }: { dataset: Dataset; locale: SupportedLocale }) {
  const first = dataset.meta.periods[0] ?? dataset.meta.latestPeriod
  return (
    <p className="inline-flex items-center gap-1.5 self-start rounded-md border border-line bg-surface px-2.5 py-1 text-xs text-ink-secondary">
      <CalendarIcon />
      Data covers {formatPeriod(first, locale)} to {formatPeriod(dataset.meta.latestPeriod, locale)}
    </p>
  )
}
