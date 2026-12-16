/**
 * LocaleSelect: the number and date format picker in the top bar. Each locale is named in its
 * own language and tagged with `lang`, so screen readers pronounce it correctly.
 */
import { SUPPORTED_LOCALES } from '#/domain/format'
import type { SupportedLocale } from '#/domain/format'
import { NativeSelect, NativeSelectOption } from '#/ui/native-select'

/** How each locale is offered, written in its own language. */
const LOCALE_NAMES: Record<SupportedLocale, string> = {
  'en-US': 'English (US)',
  'de-DE': 'Deutsch',
  'pt-BR': 'Português (Brasil)',
  'ja-JP': '日本語',
}

export interface LocaleSelectProps {
  locale: SupportedLocale
  /** The dataset's currency, shown next to each locale since amounts stay in it. */
  currency: string
  onLocaleChange: (locale: SupportedLocale) => void
}

/** A labelled select of the supported locales. Reports only supported values. */
export function LocaleSelect({ locale, currency, onLocaleChange }: LocaleSelectProps) {
  return (
    <NativeSelect
      label="Format"
      value={locale}
      onChange={(event) => {
        const chosen = SUPPORTED_LOCALES.find((option) => option === event.target.value)
        if (chosen) onLocaleChange(chosen)
      }}
    >
      {SUPPORTED_LOCALES.map((option) => (
        <NativeSelectOption key={option} value={option} lang={option}>
          {LOCALE_NAMES[option]}, {currency}
        </NativeSelectOption>
      ))}
    </NativeSelect>
  )
}
