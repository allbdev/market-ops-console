/**
 * The row of headline numbers at the top of the dashboard, for the scope and period in view.
 *
 * Four tiles: revenue, forecast attainment, what needs attention (`AttentionTile`), and the
 * strongest grower (`GrowerTile`). The last two change with the drill level. All numbers come
 * from `domain/`; each tile is its own component.
 */
import type { Dataset } from '#/contract/dataset'
import type { Period } from '#/contract/period'
import { formatMoney, formatPercent, formatPeriod } from '#/domain/format'
import type { SupportedLocale } from '#/domain/format'
import { scopeKpis } from '#/domain/kpis'
import type { Scope } from '#/domain/scope'
import { AttentionTile } from './attention-tile'
import type { DrillActions } from './drill'
import { GrowerTile } from './grower-tile'
import { KpiTile, toneOf } from './kpi-tile'

export interface KpiTilesProps {
  dataset: Dataset
  scope: Scope
  period: Period
  locale: SupportedLocale
  actions: DrillActions
}

/** The four headline tiles for a scope and period, as a description list named "Key figures". */
export function KpiTiles({ dataset, scope, period, locale, actions }: KpiTilesProps) {
  const kpis = scopeKpis(dataset, scope, period)
  const currency = dataset.meta.currency
  const money = (value: number) => formatMoney(value, { locale, currency, compact: true })
  const yearEarlier = dataset.meta.periods[dataset.meta.periods.indexOf(period) - 12]

  return (
    <dl
      aria-label="Key figures"
      className="grid grid-cols-[repeat(auto-fit,minmax(min(210px,100%),1fr))] gap-3"
    >
      <KpiTile
        label={`Revenue, ${formatPeriod(period, locale)}`}
        value={money(kpis.actual)}
        detail={`${formatPercent(kpis.growthPct, { locale, signed: true })} vs ${
          yearEarlier ? formatPeriod(yearEarlier, locale) : 'a year earlier'
        }`}
        detailTone={toneOf(kpis.growthPct)}
      />
      <KpiTile
        label="Forecast attainment"
        value={formatPercent(kpis.attainmentPct, { locale })}
        detail={`${money(kpis.actual)} actual vs ${money(kpis.forecast)} forecast`}
      />
      <AttentionTile dataset={dataset} scope={scope} period={period} locale={locale} />
      <GrowerTile dataset={dataset} scope={scope} period={period} locale={locale} actions={actions} />
    </dl>
  )
}
