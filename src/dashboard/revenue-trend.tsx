/**
 * The scope's revenue over all 24 months: actual, forecast and prior year, with the selected
 * month marked and the dataset's anomalies flagged. Clicking a month selects it.
 *
 * Drawn with Recharts (`responsive` sizes it with CSS, so it also renders on the server). The
 * three lines differ in weight and dash pattern, not only colour. Anomalies get a diamond on
 * the actual line and a written note under the chart. The table alternative lists every
 * month, and each month there is a button, which is the keyboard route to picking a period.
 */
import { CartesianGrid, Line, LineChart, ReferenceDot, ReferenceLine, Tooltip, XAxis, YAxis } from 'recharts'
import type { Dataset } from '#/contract/dataset'
import { PeriodSchema } from '#/contract/period'
import type { Period } from '#/contract/period'
import { formatMoney, formatPercent, formatPeriod } from '#/domain/format'
import type { SupportedLocale } from '#/domain/format'
import { anomaliesInScope } from '#/domain/insights'
import { scopeTrend } from '#/domain/kpis'
import type { TrendPoint } from '#/domain/kpis'
import { scopeName } from '#/domain/scope'
import type { Scope } from '#/domain/scope'
import { ChartFrame } from '#/ui/chart-frame'
import type { DrillActions } from './drill'

export interface RevenueTrendProps {
  dataset: Dataset
  scope: Scope
  period: Period
  locale: SupportedLocale
  actions: DrillActions
}

// Series colours are design tokens, read through CSS variables so the chart follows the theme.
const ACTUAL_COLOUR = 'var(--action)'
const FORECAST_COLOUR = 'var(--ink)'
const PRIOR_YEAR_COLOUR = 'var(--ink-muted)'
const ANOMALY_COLOUR = 'var(--status-off)'

/** The revenue trend card: legend, chart, anomaly notes and the table alternative. */
export function RevenueTrend({ dataset, scope, period, locale, actions }: RevenueTrendProps) {
  const trend = scopeTrend(dataset, scope)
  const anomalies = anomaliesInScope(dataset, scope)
  const first = dataset.meta.periods[0]
  const last = dataset.meta.periods.at(-1)
  const range = first && last ? `${formatPeriod(first, locale)} to ${formatPeriod(last, locale)}` : ''

  return (
    <ChartFrame
      title={`${scopeName(dataset, scope)} revenue, ${range}`}
      actions={<TrendLegend />}
      table={
        <TrendTable
          trend={trend}
          period={period}
          locale={locale}
          currency={dataset.meta.currency}
          actions={actions}
        />
      }
      footnote={
        <>
          Click a month to show it across the dashboard.
          {anomalies.map(({ market, anomaly }) => (
            <span
              key={`${market.id}-${anomaly.period}`}
              className="mt-1 flex items-center gap-1.5 text-ink-secondary"
            >
              <AnomalyDiamond />
              {formatPeriod(anomaly.period, locale)}, {market.name}: {anomaly.note}
            </span>
          ))}
        </>
      }
    >
      <TrendChart
        trend={trend}
        period={period}
        locale={locale}
        currency={dataset.meta.currency}
        anomalyPeriods={new Set(anomalies.map(({ anomaly }) => anomaly.period))}
        summary={trendSummary(trend, scopeName(dataset, scope), locale, dataset.meta.currency)}
        onSelectPeriod={actions.selectPeriod}
      />
    </ChartFrame>
  )
}

/** A one-sentence description of the trend, for screen readers. */
function trendSummary(
  trend: Array<TrendPoint>,
  name: string,
  locale: SupportedLocale,
  currency: string,
): string {
  const start = trend[0]
  const end = trend.at(-1)
  if (!start || !end) return `${name} revenue: no data.`
  const money = (value: number) => formatMoney(value, { locale, currency, compact: true })
  return `Line chart of ${name} revenue, from ${money(start.actual)} in ${formatPeriod(start.period, locale, 'long')} to ${money(end.actual)} in ${formatPeriod(end.period, locale, 'long')}, with forecast and prior year for comparison. The table view lists every month.`
}

interface TrendChartProps {
  trend: Array<TrendPoint>
  period: Period
  locale: SupportedLocale
  currency: string
  anomalyPeriods: Set<Period>
  summary: string
  onSelectPeriod: (period: Period) => void
}

function TrendChart({
  trend,
  period,
  locale,
  currency,
  anomalyPeriods,
  summary,
  onSelectPeriod,
}: TrendChartProps) {
  const selected = trend.find((point) => point.period === period)
  const money = (value: number) => formatMoney(value, { locale, currency, compact: true })

  return (
    <figure className="m-0">
      <figcaption className="sr-only">{summary}</figcaption>
      <LineChart
        responsive
        data={trend}
        className="h-60 w-full cursor-pointer"
        margin={{ top: 12, right: 12, bottom: 0, left: 4 }}
        onClick={(state) => {
          const clicked = PeriodSchema.safeParse(state.activeLabel)
          if (clicked.success) onSelectPeriod(clicked.data)
        }}
      >
        <CartesianGrid vertical={false} stroke="var(--line)" />
        <XAxis
          dataKey="period"
          tickFormatter={(value: string) => formatPeriod(value, locale)}
          tick={{ fontSize: 11, fill: 'var(--ink-muted)' }}
          tickLine={false}
          axisLine={{ stroke: 'var(--line)' }}
          minTickGap={24}
        />
        <YAxis
          tickFormatter={money}
          tick={{ fontSize: 11, fill: 'var(--ink-muted)' }}
          tickLine={false}
          axisLine={false}
          width={76}
          domain={['auto', 'auto']}
        />
        <Tooltip
          content={(props) => (
            <TrendTooltip
              active={props.active}
              label={props.label}
              trend={trend}
              locale={locale}
              currency={currency}
            />
          )}
        />
        <Line
          type="monotone"
          dataKey="priorYear"
          name="Prior year"
          stroke={PRIOR_YEAR_COLOUR}
          strokeWidth={2}
          strokeDasharray="1.5 4"
          strokeLinecap="round"
          dot={false}
          isAnimationActive={false}
        />
        <Line
          type="monotone"
          dataKey="forecast"
          name="Forecast"
          stroke={FORECAST_COLOUR}
          strokeWidth={1.6}
          strokeDasharray="6 4"
          dot={false}
          isAnimationActive={false}
        />
        <Line
          type="monotone"
          dataKey="actual"
          name="Actual"
          stroke={ACTUAL_COLOUR}
          strokeWidth={2.6}
          dot={false}
          activeDot={{ r: 5 }}
          isAnimationActive={false}
        />
        {selected ? (
          <>
            <ReferenceLine x={selected.period} stroke={ACTUAL_COLOUR} strokeDasharray="2 3" />
            <ReferenceDot
              x={selected.period}
              y={selected.actual}
              r={5}
              fill={ACTUAL_COLOUR}
              stroke="white"
              strokeWidth={2}
            />
          </>
        ) : null}
        {trend
          .filter((point) => anomalyPeriods.has(point.period))
          .map((point) => (
            <ReferenceDot
              key={`anomaly-${point.period}`}
              x={point.period}
              y={point.actual}
              shape={(shapeProps: { cx?: number; cy?: number }) => (
                <path
                  d={`M${shapeProps.cx ?? 0},${(shapeProps.cy ?? 0) - 7} l7,7 l-7,7 l-7,-7 Z`}
                  fill={ANOMALY_COLOUR}
                  stroke="white"
                  strokeWidth={1.5}
                />
              )}
            />
          ))}
      </LineChart>
    </figure>
  )
}

interface TrendTooltipProps {
  active: boolean | undefined
  /** The hovered x-axis value, which is the period. Validated before use. */
  label: unknown
  trend: Array<TrendPoint>
  locale: SupportedLocale
  currency: string
}

function TrendTooltip({ active, label, trend, locale, currency }: TrendTooltipProps) {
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

function TrendLegend() {
  return (
    <div className="flex flex-wrap items-center gap-4 text-xs text-ink-secondary" aria-hidden="true">
      <span className="flex items-center gap-1.5">
        <span className="h-[3px] w-[18px] rounded-sm bg-action" />
        Actual
      </span>
      <span className="flex items-center gap-1.5">
        <svg width="18" height="4">
          <path d="M0 2h18" stroke="var(--ink)" strokeWidth="2" strokeDasharray="5 3" />
        </svg>
        Forecast
      </span>
      <span className="flex items-center gap-1.5">
        <svg width="18" height="4">
          <path
            d="M0 2h18"
            stroke="var(--ink-muted)"
            strokeWidth="2"
            strokeDasharray="1.5 3"
            strokeLinecap="round"
          />
        </svg>
        Prior year
      </span>
    </div>
  )
}

function AnomalyDiamond() {
  return (
    <svg width="10" height="10" viewBox="-6 -6 12 12" aria-hidden="true">
      <path d="M0,-5 L5,0 L0,5 L-5,0 Z" className="fill-status-off" />
    </svg>
  )
}

interface TrendTableProps {
  trend: Array<TrendPoint>
  period: Period
  locale: SupportedLocale
  currency: string
  actions: DrillActions
}

/** Every month as a row. The month is a button that selects it, like clicking the chart. */
function TrendTable({ trend, period, locale, currency, actions }: TrendTableProps) {
  const money = (value: number) => formatMoney(value, { locale, currency })
  const cell = 'px-3 py-1.5 text-right tabular'
  return (
    <table className="w-full text-sm">
      <caption className="sr-only">
        Revenue by month: actual, forecast, attainment, prior year and growth.
      </caption>
      <thead className="bg-surface-subtle text-xs text-ink-muted">
        <tr>
          <th scope="col" className="px-3 py-2 text-left font-semibold">
            Month
          </th>
          <th scope="col" className="px-3 py-2 text-right font-semibold">
            Actual
          </th>
          <th scope="col" className="px-3 py-2 text-right font-semibold">
            Forecast
          </th>
          <th scope="col" className="px-3 py-2 text-right font-semibold">
            Attainment
          </th>
          <th scope="col" className="px-3 py-2 text-right font-semibold">
            Prior year
          </th>
          <th scope="col" className="px-3 py-2 text-right font-semibold">
            Growth YoY
          </th>
        </tr>
      </thead>
      <tbody>
        {trend.map((point) => (
          <tr
            key={point.period}
            className="border-t border-line aria-selected:bg-action-soft"
            aria-selected={point.period === period}
          >
            <th scope="row" className="px-3 py-1.5 text-left font-medium">
              <button
                type="button"
                onClick={() => actions.selectPeriod(point.period)}
                aria-current={point.period === period ? 'date' : undefined}
                className="text-action hover:text-action-hover hover:underline aria-[current=date]:font-semibold aria-[current=date]:text-ink"
              >
                {formatPeriod(point.period, locale)}
              </button>
            </th>
            <td className={cell}>{money(point.actual)}</td>
            <td className={cell}>{money(point.forecast)}</td>
            <td className={cell}>{formatPercent(point.attainmentPct, { locale })}</td>
            <td className={cell}>{money(point.priorYear)}</td>
            <td className={cell}>{formatPercent(point.growthPct, { locale, signed: true })}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
