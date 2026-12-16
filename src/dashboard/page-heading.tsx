/**
 * PageHeading: the scope's name as the page's h1, a line on what the scope contains and which
 * month is shown, and a chip with the date the source data was refreshed. It also holds the
 * live region that announces view changes, since the h1 is what changes.
 */
import type { Dataset } from '#/contract/dataset'
import type { Period } from '#/contract/period'
import { formatPeriod } from '#/domain/format'
import type { SupportedLocale } from '#/domain/format'
import { marketsInScope } from '#/domain/insights'
import { scopeName } from '#/domain/scope'
import type { Scope } from '#/domain/scope'
import { Badge } from '#/ui/badge'
import { ViewAnnouncer } from './view-announcer'

export interface PageHeadingProps {
  dataset: Dataset
  scope: Scope
  period: Period
  locale: SupportedLocale
  /** A replay is stepping through the months: don't announce each one (see ViewAnnouncer). */
  replaying?: boolean
}

/** One sentence on what the scope covers, e.g. "5 markets." for a region. */
export function describeScope(dataset: Dataset, scope: Scope): string {
  switch (scope.level) {
    case 'portfolio':
      return `${dataset.markets.length} markets, ${dataset.products.length} products, ${dataset.regions.length} regions.`
    case 'region':
      return `${marketsInScope(dataset, scope).length} markets.`
    case 'market': {
      const regionId = dataset.markets.find((market) => market.id === scope.marketId)?.regionId
      const region = dataset.regions.find((candidate) => candidate.id === regionId)?.name
      return `A market in ${region ?? 'the portfolio'}, ${dataset.products.length} products.`
    }
    case 'product':
      return `A product, as sold in ${scopeName(dataset, { level: 'market', marketId: scope.marketId })}.`
  }
}

/** The page's h1 and its context line, with the source-data refresh date. */
export function PageHeading({ dataset, scope, period, locale, replaying = false }: PageHeadingProps) {
  // The refresh date is a UTC timestamp; formatting it in UTC keeps server and browser in step.
  const refreshed = new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeZone: 'UTC' }).format(
    new Date(dataset.meta.generatedAt),
  )

  return (
    <section
      aria-labelledby="page-title"
      className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3"
    >
      <div className="flex flex-col gap-1">
        <h1 id="page-title" className="font-display text-[28px] font-semibold tracking-tight">
          {scope.level === 'portfolio' ? 'Portfolio health' : scopeName(dataset, scope)}
        </h1>
        <p className="text-ink-muted">
          {describeScope(dataset, scope)} Showing {formatPeriod(period, locale, 'long')}
          {period === dataset.meta.latestPeriod ? ', the latest month.' : '.'}
        </p>
        <ViewAnnouncer
          view={`${scopeName(dataset, scope)}, ${formatPeriod(period, locale, 'long')}`}
          quiet={replaying}
        />
      </div>
      <Badge className="gap-2 bg-surface px-3 py-1">
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
          className="text-source"
        >
          <ellipse cx="12" cy="5" rx="8" ry="3" />
          <path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5" />
          <path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3" />
        </svg>
        Source data, refreshed {refreshed}
      </Badge>
    </section>
  )
}
