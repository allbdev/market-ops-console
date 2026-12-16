/**
 * "Needs attention": the flagged markets in the current scope, worst first, each one a link
 * that drills into it.
 *
 * Each row says why in numbers (attainment and growth for the selected period) and adds the
 * dataset's latest anomaly up to that period, dated, since it may describe an earlier month.
 * The list itself is the dataset's judgement at the latest period (see `marketsNeedingAttention`). Status is shown as shape, word and colour.
 */
import type { SupportedLocale } from '#/domain/format'
import { formatPercent, formatPeriod } from '#/domain/format'
import type { MarketNeedingAttention } from '#/domain/kpis'
import { STATUS_STYLES, StatusShape } from '#/ui/status-badge'
import { DrillLink } from './drill'
import type { DrillActions } from './drill'

export interface RiskListProps {
  /** Flagged markets, already in display order (see `attentionInScope`). */
  entries: Array<MarketNeedingAttention>
  locale: SupportedLocale
  actions: DrillActions
}

/** The list of markets that need attention, or a short all-clear when there are none. */
export function RiskList({ entries, locale, actions }: RiskListProps) {
  return (
    <section
      aria-labelledby="needs-attention"
      className="flex min-w-0 flex-col gap-1 rounded-xl border border-line bg-surface p-4"
    >
      <h2 id="needs-attention" className="mb-2 text-[15px] font-semibold">
        Needs attention
      </h2>
      {entries.length === 0 ? (
        <p className="flex items-center gap-2 text-sm text-ink-secondary">
          <StatusShape status="on_track" size={12} />
          Every market here is on track.
        </p>
      ) : (
        <ul className="flex flex-col">
          {entries.map((entry) => (
            <li key={entry.market.id} className="border-t border-line first:border-t-0">
              <DrillLink
                scope={{ level: 'market', marketId: entry.market.id }}
                actions={actions}
                className="flex items-start gap-2.5 rounded-lg px-2 py-2.5 text-ink hover:bg-surface-subtle hover:text-ink"
              >
                <span className="mt-0.5">
                  <StatusShape status={entry.status} size={14} />
                </span>
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="flex justify-between gap-2">
                    <span className="font-semibold">{entry.market.name}</span>
                    <span className={`text-xs font-semibold ${STATUS_STYLES[entry.status].textClass}`}>
                      {STATUS_STYLES[entry.status].label}
                    </span>
                  </span>
                  <span className="text-xs text-ink-muted tabular">
                    {formatPercent(entry.kpis.attainmentPct, { locale })} of forecast,{' '}
                    {formatPercent(entry.kpis.growthPct, { locale, signed: true })} YoY
                  </span>
                  {entry.anomaly ? (
                    <span className="text-xs text-ink-secondary">
                      {formatPeriod(entry.anomaly.period, locale)}: {entry.anomaly.note}
                    </span>
                  ) : null}
                </span>
              </DrillLink>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
