/**
 * The console's top bar: the product mark, the drill path, the search (command palette), the
 * view controls (mode, period with its replay, number format), and the way to the alert rules
 * with the number of flagged markets.
 *
 * A layout component: each control is its own component, and every one of them writes to the
 * URL through the callbacks it gets, so the view survives a reload and can be shared as a link.
 */
import type { Dataset } from '#/contract/dataset'
import type { Period } from '#/contract/period'
import type { SupportedLocale } from '#/domain/format'
import type { Scope } from '#/domain/scope'
import type { DashboardMode } from '#/state/view-state'
import { AlertsLink } from './alerts-link'
import { BrandMark } from './brand-mark'
import { Breadcrumb } from './breadcrumb'
import { CommandPalette } from './command-palette'
import type { DrillActions } from './drill'
import { LocaleSelect } from './locale-select'
import { PeriodSelect } from './period-select'
import { ReplayButton } from './replay-button'
import type { Replay } from './use-replay'
import { ViewModeToggle } from './view-mode-toggle'

export interface AppHeaderProps {
  dataset: Dataset
  scope: Scope
  period: Period
  mode: DashboardMode
  locale: SupportedLocale
  actions: DrillActions
  /** Markets matching at least one enabled alert rule in `period`. */
  flaggedMarketCount: number
  onModeChange: (mode: DashboardMode) => void
  onLocaleChange: (locale: SupportedLocale) => void
  /** Opens the alert rules page from the command palette, keeping the view. */
  onOpenAlerts: () => void
  /** The month replay, owned by the route (see useReplay). */
  replay: Replay
}

/** The top bar with the drill path and the view controls. */
export function AppHeader({
  dataset,
  scope,
  period,
  mode,
  locale,
  actions,
  flaggedMarketCount,
  onModeChange,
  onLocaleChange,
  onOpenAlerts,
  replay,
}: AppHeaderProps) {
  return (
    <header className="flex flex-wrap items-center gap-x-5 gap-y-3 border-b border-line bg-surface px-6 py-2.5">
      <BrandMark actions={actions} />
      <Breadcrumb dataset={dataset} scope={scope} actions={actions} />
      <div className="flex-1" />
      <CommandPalette
        dataset={dataset}
        mode={mode}
        actions={actions}
        onModeChange={onModeChange}
        onOpenAlerts={onOpenAlerts}
      />
      <ViewModeToggle mode={mode} onModeChange={onModeChange} />
      <div className="flex items-center gap-2">
        <PeriodSelect
          dataset={dataset}
          period={period}
          locale={locale}
          onSelectPeriod={actions.selectPeriod}
        />
        <ReplayButton
          playing={replay.playing}
          outcome={replay.outcome}
          locale={locale}
          onPlay={replay.play}
          onPause={replay.pause}
        />
      </div>
      <LocaleSelect locale={locale} currency={dataset.meta.currency} onLocaleChange={onLocaleChange} />
      <AlertsLink flaggedMarketCount={flaggedMarketCount} />
    </header>
  )
}
