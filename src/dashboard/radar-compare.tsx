/**
 * RadarCompare: the analyst view's "Compare markets" card. Up to four markets on one radar
 * (revenue, growth, attainment, share) for the month in view, with a picker to add a market,
 * a legend to remove one, and a table alternative.
 *
 * The compared ids live in the URL (`compare`), so the page resolves them and passes them in;
 * this component only reports changes. Scales are fixed for the whole dataset (see
 * `domain/compare.ts`) and printed in the footnote, so the shapes are honest about what the
 * edge of the radar means.
 */
import { lazy, Suspense, useMemo } from 'react'
import type { Dataset } from '#/contract/dataset'
import type { Period } from '#/contract/period'
import { MAX_COMPARED, radarProfile, radarScales } from '#/domain/compare'
import type { RadarScales } from '#/domain/compare'
import { formatMoney, formatPercent, formatPeriod } from '#/domain/format'
import type { SupportedLocale } from '#/domain/format'
import { ChartFrame } from '#/ui/chart-frame'
import { Skeleton } from '#/ui/skeleton'
import { AddMarketSelect } from './add-market-select'
import { CompareLegend } from './compare-legend'
import { CompareTable } from './compare-table'

// Loaded as its own chunk, so the first paint doesn't wait for the charting library. The server
// still renders it into the HTML; the skeleton only shows on a client-side visit that gets here
// before the chunk has loaded.
const CompareRadarChart = lazy(() =>
  import('./compare-radar-chart').then((module) => ({ default: module.CompareRadarChart })),
)

export interface RadarCompareProps {
  dataset: Dataset
  period: Period
  /** Market ids to compare, already resolved by comparedMarketIds (1..MAX_COMPARED, valid). */
  comparedIds: ReadonlyArray<string>
  locale: SupportedLocale
  /** Called with the new list of ids when a market is added or removed. */
  onCompareChange: (ids: Array<string>) => void
}

/** The radar comparison card for the analyst view. */
export function RadarCompare({ dataset, period, comparedIds, locale, onCompareChange }: RadarCompareProps) {
  const scales = useMemo(() => radarScales(dataset), [dataset])
  const profiles = comparedIds.map((marketId) => radarProfile(dataset, marketId, period, scales))
  const currency = dataset.meta.currency
  const monthName = formatPeriod(period, locale, 'long')

  const addable = dataset.markets
    .filter((market) => !comparedIds.includes(market.id))
    .map((market) => ({ marketId: market.id, name: market.name }))

  const names = profiles.map((profile) => profile.name).join(', ')
  const summary = `Radar comparing ${names} in ${monthName} on revenue, growth against the prior year, forecast attainment and market share. Use "View as table" for the numbers.`

  return (
    <ChartFrame
      title={`Compare markets, ${formatPeriod(period, locale)}`}
      actions={
        <AddMarketSelect
          options={addable}
          full={comparedIds.length >= MAX_COMPARED}
          onAdd={(marketId) => onCompareChange([...comparedIds, marketId])}
        />
      }
      table={<CompareTable profiles={profiles} period={period} locale={locale} currency={currency} />}
      footnote={scaleFootnote(scales, locale, currency)}
    >
      <div className="flex flex-col gap-3">
        <Suspense fallback={<Skeleton label="Loading the comparison chart" className="h-[340px]" />}>
          <CompareRadarChart profiles={profiles} summary={summary} />
        </Suspense>
        <CompareLegend
          entries={profiles}
          onRemove={(marketId) => onCompareChange(comparedIds.filter((id) => id !== marketId))}
        />
      </div>
    </ChartFrame>
  )
}

/** The fixed axis ranges in words, so the edge of the radar has a meaning. */
function scaleFootnote(scales: RadarScales, locale: SupportedLocale, currency: string): string {
  const money = (value: number) => formatMoney(value, { locale, currency, compact: true })
  const percent = (value: number, signed = false) => formatPercent(value, { locale, signed })
  return (
    `Scales are fixed across all months: revenue ${money(scales.revenue.min)} to ${money(scales.revenue.max)}, ` +
    `growth ${percent(scales.growth.min, true)} to ${percent(scales.growth.max, true)}, ` +
    `attainment ${percent(scales.attainment.min)} to ${percent(scales.attainment.max)}, ` +
    `share ${percent(scales.share.min)} to ${percent(scales.share.max)} (latest figure, no history).`
  )
}
