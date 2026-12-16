/**
 * PeriodSelect: the month picker in the top bar, newest month first, with the latest marked.
 * A native select: keyboard, screen-reader and mobile behaviour come for free.
 */
import type { Dataset } from '#/contract/dataset'
import { PeriodSchema } from '#/contract/period'
import type { Period } from '#/contract/period'
import { formatPeriod } from '#/domain/format'
import type { SupportedLocale } from '#/domain/format'
import { NativeSelect, NativeSelectOption } from '#/ui/native-select'

export interface PeriodSelectProps {
  dataset: Dataset
  period: Period
  locale: SupportedLocale
  onSelectPeriod: (period: Period) => void
}

/** A labelled select of every month in the data. Reports only valid periods. */
export function PeriodSelect({ dataset, period, locale, onSelectPeriod }: PeriodSelectProps) {
  return (
    <NativeSelect
      label="Period"
      value={period}
      onChange={(event) => {
        const chosen = PeriodSchema.safeParse(event.target.value)
        if (chosen.success) onSelectPeriod(chosen.data)
      }}
    >
      {[...dataset.meta.periods].reverse().map((option) => (
        <NativeSelectOption key={option} value={option}>
          {formatPeriod(option, locale, 'long')}
          {option === dataset.meta.latestPeriod ? ' (latest)' : ''}
        </NativeSelectOption>
      ))}
    </NativeSelect>
  )
}
