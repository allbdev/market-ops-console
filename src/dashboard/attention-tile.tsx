/**
 * AttentionTile: the "what needs attention" headline tile. Above a market it counts flagged
 * markets (off track and at risk); at a market or product it shows that market's status and
 * its latest anomaly. Numbers come from `domain/`.
 */
import type { Dataset } from '#/contract/dataset'
import type { Period } from '#/contract/period'
import { formatPeriod } from '#/domain/format'
import type { SupportedLocale } from '#/domain/format'
import { attentionInScope, marketsInScope } from '#/domain/insights'
import { latestAnomalyBy } from '#/domain/kpis'
import type { Scope } from '#/domain/scope'
import { StatusBadge } from '#/ui/status-badge'
import { StatusShape } from '#/ui/status-shape'
import { KpiTile } from './kpi-tile'

export interface AttentionTileProps {
  dataset: Dataset
  scope: Scope
  period: Period
  locale: SupportedLocale
}

/** The attention tile for a scope. Renders nothing for an unknown market. */
export function AttentionTile({ dataset, scope, period, locale }: AttentionTileProps) {
  if (scope.level === 'market' || scope.level === 'product') {
    const market = dataset.markets.find((candidate) => candidate.id === scope.marketId)
    if (!market) return null
    // Status is the dataset's judgement at its latest month; it doesn't move with the period, so
    // say when it was made whenever an earlier month is in view. The anomaly keeps its own date.
    const latest = dataset.meta.latestPeriod
    const asOf = period === latest ? '' : `, as of ${formatPeriod(latest, locale)}`
    const anomaly = latestAnomalyBy(market, period)
    return (
      <KpiTile
        label={`${market.name} status${asOf}`}
        value={<StatusBadge status={market.kpis.status} className="text-xl" />}
        detail={
          anomaly ? `${formatPeriod(anomaly.period, locale)}: ${anomaly.note}` : 'No anomalies reported.'
        }
      />
    )
  }

  const flagged = attentionInScope(dataset, scope, period)
  const offTrack = flagged.filter((entry) => entry.status === 'off_track').length
  const atRisk = flagged.length - offTrack
  return (
    <KpiTile
      label="Markets needing attention"
      value={
        <>
          {flagged.length}{' '}
          <span className="text-base font-medium text-ink-muted">
            of {marketsInScope(dataset, scope).length}
          </span>
        </>
      }
      detail={
        <span className="flex gap-2.5">
          <span className="flex items-center gap-1.5">
            <StatusShape status="off_track" size={10} />
            {offTrack} off track
          </span>
          <span className="flex items-center gap-1.5">
            <StatusShape status="at_risk" size={11} />
            {atRisk} at risk
          </span>
        </span>
      }
    />
  )
}
