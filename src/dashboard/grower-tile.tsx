/**
 * GrowerTile: the "strongest grower" headline tile. Above a market it names the fastest-growing
 * market (or, at a market, product) as a drill link; at a product, which has nothing below it,
 * it shows the change against the previous month instead. Numbers come from `domain/`.
 */
import type { Dataset } from '#/contract/dataset'
import type { Period } from '#/contract/period'
import { formatPercent, formatPeriod } from '#/domain/format'
import type { SupportedLocale } from '#/domain/format'
import { strongestGrower } from '#/domain/insights'
import { previousPeriod, scopeKpis } from '#/domain/kpis'
import type { Scope } from '#/domain/scope'
import type { DrillActions } from './drill'
import { DrillLink } from './drill-link'
import { KpiTile, toneOf } from './kpi-tile'

export interface GrowerTileProps {
  dataset: Dataset
  scope: Scope
  period: Period
  locale: SupportedLocale
  actions: DrillActions
}

/** The grower tile for a scope. */
export function GrowerTile({ dataset, scope, period, locale, actions }: GrowerTileProps) {
  if (scope.level === 'product') {
    const kpis = scopeKpis(dataset, scope, period)
    const before = previousPeriod(dataset, period)
    return (
      <KpiTile
        label="Change vs previous month"
        value={formatPercent(kpis.momPct, { locale, signed: true })}
        detail={before ? `Against ${formatPeriod(before, locale)}` : 'No earlier month in the data'}
        detailTone={toneOf(kpis.momPct)}
      />
    )
  }

  const grower = strongestGrower(dataset, scope, period)
  const label = scope.level === 'market' ? 'Strongest product' : 'Strongest grower'
  if (!grower) return <KpiTile label={label} value="n/a" detail="No prior-year figures to compare" />

  return (
    <KpiTile
      label={label}
      value={
        <DrillLink
          scope={grower.scope}
          actions={actions}
          className="text-ink underline decoration-line-strong underline-offset-4 hover:text-action hover:decoration-action"
        >
          {grower.name}
        </DrillLink>
      }
      detail={`${formatPercent(grower.growthPct, { locale, signed: true })} YoY, ${formatPercent(grower.attainmentPct, { locale })} of forecast`}
      detailTone={toneOf(grower.growthPct)}
    />
  )
}
