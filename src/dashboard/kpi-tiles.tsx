/**
 * The row of headline numbers at the top of the dashboard, for the scope and period in view.
 *
 * Four tiles: revenue, forecast attainment, what needs attention, and the strongest grower.
 * The last two change with the drill level: above a market they count flagged markets and
 * name the fastest-growing market (or product); at a market they show its status; at a
 * product, its change against the previous month. All numbers come from `domain/`.
 */
import type { ReactNode } from 'react'
import type { Dataset } from '#/contract/dataset'
import type { Period } from '#/contract/period'
import { formatMoney, formatPercent, formatPeriod } from '#/domain/format'
import type { SupportedLocale } from '#/domain/format'
import { attentionInScope, marketsInScope, strongestGrower } from '#/domain/insights'
import { latestAnomalyBy, previousPeriod, scopeKpis } from '#/domain/kpis'
import type { Scope } from '#/domain/scope'
import { StatusBadge, StatusShape } from '#/ui/status-badge'
import { DrillLink } from './drill'
import type { DrillActions } from './drill'

type Tone = 'positive' | 'negative' | 'neutral'

const TONE_CLASSES: Record<Tone, string> = {
  positive: 'text-source font-medium',
  negative: 'text-status-off font-medium',
  neutral: 'text-ink-secondary',
}

/** The tone of a change: positive above zero, negative below. The sign is always printed too. */
function toneOf(value: number | null): Tone {
  if (value === null || value === 0) return 'neutral'
  return value > 0 ? 'positive' : 'negative'
}

export interface KpiTileProps {
  label: string
  value: ReactNode
  detail?: ReactNode
  detailTone?: Tone
}

/** One headline number: a label, the value, and a line of context under it. */
export function KpiTile({ label, value, detail, detailTone = 'neutral' }: KpiTileProps) {
  return (
    <div className="flex flex-col gap-1.5 rounded-xl border border-line bg-surface p-4">
      <dt className="text-xs font-semibold text-ink-muted">{label}</dt>
      <dd className="font-display text-[30px] leading-tight font-semibold tabular">{value}</dd>
      {detail ? <dd className={`text-[13px] tabular ${TONE_CLASSES[detailTone]}`}>{detail}</dd> : null}
    </div>
  )
}

export interface KpiTilesProps {
  dataset: Dataset
  scope: Scope
  period: Period
  locale: SupportedLocale
  actions: DrillActions
}

/** The four headline tiles for a scope and period. */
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

interface AttentionTileProps {
  dataset: Dataset
  scope: Scope
  period: Period
  locale: SupportedLocale
}

function AttentionTile({ dataset, scope, period, locale }: AttentionTileProps) {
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

function GrowerTile({ dataset, scope, period, locale, actions }: KpiTilesProps) {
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
