/**
 * The console's top bar: the product mark, the drill path, and the view controls (mode,
 * period, number format).
 *
 * Every control here writes to the URL through the callbacks it gets, so the view survives a
 * reload and can be shared as a link. The selects are native elements: they come with
 * keyboard, screen-reader and mobile behaviour for free.
 */
import type { Dataset } from '#/contract/dataset'
import { PeriodSchema } from '#/contract/period'
import type { Period } from '#/contract/period'
import { formatPeriod, SUPPORTED_LOCALES } from '#/domain/format'
import type { SupportedLocale } from '#/domain/format'
import type { Scope } from '#/domain/scope'
import { DashboardModeSchema } from '#/state/view-state'
import type { DashboardMode } from '#/state/view-state'
import { Breadcrumb } from './breadcrumb'
import { DrillLink } from './drill'
import type { DrillActions } from './drill'

/** How each locale is offered in the format picker, written in its own language. */
const LOCALE_NAMES: Record<SupportedLocale, string> = {
  'en-US': 'English (US)',
  'de-DE': 'Deutsch',
  'pt-BR': 'Português (Brasil)',
  'ja-JP': '日本語',
}

const MODE_LABELS: Record<DashboardMode, string> = {
  executive: 'Executive',
  analyst: 'Analyst',
}

export interface AppHeaderProps {
  dataset: Dataset
  scope: Scope
  period: Period
  mode: DashboardMode
  locale: SupportedLocale
  actions: DrillActions
  onModeChange: (mode: DashboardMode) => void
  onLocaleChange: (locale: SupportedLocale) => void
}

/** The top bar with the drill path and the view controls. */
export function AppHeader({
  dataset,
  scope,
  period,
  mode,
  locale,
  actions,
  onModeChange,
  onLocaleChange,
}: AppHeaderProps) {
  const controlClass = 'h-9 rounded-lg border border-line-strong bg-surface px-2.5 text-[13px] text-ink'

  return (
    <header className="flex flex-wrap items-center gap-x-5 gap-y-3 border-b border-line bg-surface px-6 py-2.5">
      <DrillMark actions={actions} />
      <Breadcrumb dataset={dataset} scope={scope} actions={actions} />
      <div className="flex-1" />

      <div role="group" aria-label="View mode" className="flex rounded-[9px] bg-ground p-[3px]">
        {DashboardModeSchema.options.map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={option === mode}
            onClick={() => onModeChange(option)}
            className="rounded-[7px] px-3.5 py-1.5 text-[13px] text-ink-secondary aria-pressed:bg-surface aria-pressed:font-semibold aria-pressed:text-ink aria-pressed:shadow-sm"
          >
            {MODE_LABELS[option]}
          </button>
        ))}
      </div>

      <label className="flex items-center gap-1.5 text-xs text-ink-muted">
        Period
        <select
          value={period}
          onChange={(event) => {
            const chosen = PeriodSchema.safeParse(event.target.value)
            if (chosen.success) actions.selectPeriod(chosen.data)
          }}
          className={controlClass}
        >
          {[...dataset.meta.periods].reverse().map((option) => (
            <option key={option} value={option}>
              {formatPeriod(option, locale, 'long')}
              {option === dataset.meta.latestPeriod ? ' (latest)' : ''}
            </option>
          ))}
        </select>
      </label>

      <label className="flex items-center gap-1.5 text-xs text-ink-muted">
        Format
        <select
          value={locale}
          onChange={(event) => {
            const chosen = SUPPORTED_LOCALES.find((option) => option === event.target.value)
            if (chosen) onLocaleChange(chosen)
          }}
          className={controlClass}
        >
          {SUPPORTED_LOCALES.map((option) => (
            <option key={option} value={option} lang={option}>
              {LOCALE_NAMES[option]}, {dataset.meta.currency}
            </option>
          ))}
        </select>
      </label>
    </header>
  )
}

/** The product mark. It links to the portfolio, the top of the drill path. */
function DrillMark({ actions }: { actions: DrillActions }) {
  return (
    <DrillLink
      scope={{ level: 'portfolio' }}
      actions={actions}
      className="flex items-center gap-2.5 text-ink hover:text-ink"
    >
      <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true">
        <rect width="26" height="26" rx="6" className="fill-ink" />
        <path d="M7 18V11M11 18V8M15 18v-5M19 18V9" stroke="white" strokeWidth="2" strokeLinecap="round" />
      </svg>
      <span className="font-display text-base font-semibold">Market Ops</span>
    </DrillLink>
  )
}
