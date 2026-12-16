/**
 * TrendTooltip: the hover card on the revenue chart, with the month's actual, forecast and
 * prior-year revenue. Recharts hands it the hovered x-axis label; the point is looked up in the
 * trend by that label, after checking it is a valid period.
 */
import { PeriodSchema } from '#/contract/period'
import { formatMoney, formatPeriod } from '#/domain/format'
import type { SupportedLocale } from '#/domain/format'
import type { TrendPoint } from '#/domain/kpis'

export interface TrendTooltipProps {
  active: boolean | undefined
  /** The hovered x-axis value, which is the period. Validated before use. */
  label: unknown
  trend: Array<TrendPoint>
  locale: SupportedLocale
  currency: string
}

/** The tooltip card, or nothing when not hovering a known month. */
export function TrendTooltip({ active, label, trend, locale, currency }: TrendTooltipProps) {
  const parsed = PeriodSchema.safeParse(label)
  const point = parsed.success ? trend.find((candidate) => candidate.period === parsed.data) : undefined
  if (!active || !point) return null
  const money = (value: number) => formatMoney(value, { locale, currency, compact: true })
  return (
    <div className="rounded-md bg-ink px-3 py-2 text-xs text-white shadow-md">
      <p className="font-semibold">{formatPeriod(point.period, locale, 'long')}</p>
      <p className="tabular">Actual {money(point.actual)}</p>
      <p className="tabular text-white/80">Forecast {money(point.forecast)}</p>
      <p className="tabular text-white/80">Prior year {money(point.priorYear)}</p>
    </div>
  )
}
