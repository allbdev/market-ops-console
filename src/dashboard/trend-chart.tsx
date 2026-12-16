/**
 * TrendChart: the revenue line chart, actual against forecast and prior year, with the
 * selected month marked and anomalies flagged by a diamond. Clicking a month selects it.
 *
 * Drawn with Recharts (`responsive` sizes it with CSS, so it also renders on the server). The
 * three lines differ in weight and dash pattern, not only colour. The figure carries a
 * one-sentence summary for screen readers; the table alternative lives in `TrendTable`.
 */
import { CartesianGrid, Line, LineChart, ReferenceDot, ReferenceLine, Tooltip, XAxis, YAxis } from 'recharts'
import { PeriodSchema } from '#/contract/period'
import type { Period } from '#/contract/period'
import { formatMoney, formatPeriod } from '#/domain/format'
import type { SupportedLocale } from '#/domain/format'
import type { TrendPoint } from '#/domain/kpis'
import { TrendTooltip } from './trend-tooltip'

// Series colours are design tokens, read through CSS variables so the chart follows the theme.
const ACTUAL_COLOUR = 'var(--action)'
const FORECAST_COLOUR = 'var(--ink)'
const PRIOR_YEAR_COLOUR = 'var(--ink-muted)'
const ANOMALY_COLOUR = 'var(--status-off)'

export interface TrendChartProps {
  trend: Array<TrendPoint>
  /** The month in view, marked with a dashed line and a dot. */
  period: Period
  locale: SupportedLocale
  currency: string
  /** Months that get an anomaly diamond on the actual line. */
  anomalyPeriods: Set<Period>
  /** Read to screen readers in place of the drawing. */
  summary: string
  onSelectPeriod: (period: Period) => void
}

/** The revenue line chart inside a `<figure>` with a screen-reader caption. */
export function TrendChart({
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
