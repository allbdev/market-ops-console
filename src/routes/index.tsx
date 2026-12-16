/**
 * `/`: the console page.
 *
 * The URL is the view state (`state/view-state.ts`): the route validates its search params and
 * strips defaults, and the loader starts the dataset query so the page renders with data on
 * the server. For now the page shows the headline numbers for the scope in the URL; the
 * dashboard and the assistant replace this in the next milestones.
 */
import { createFileRoute, stripSearchParams } from '@tanstack/react-router'
import { formatMoney, formatPercent, formatPeriod } from '#/domain/format'
import { marketsNeedingAttention, scopeKpis } from '#/domain/kpis'
import { scopeName, scopePath } from '#/domain/scope'
import { datasetQueryOptions, useDataset } from '#/state/dataset-query'
import { scopeFromSearch, selectedPeriod, VIEW_SEARCH_DEFAULTS, ViewSearchSchema } from '#/state/view-state'

export const Route = createFileRoute('/')({
  validateSearch: ViewSearchSchema,
  search: { middlewares: [stripSearchParams(VIEW_SEARCH_DEFAULTS)] },
  loader: ({ context }) => context.queryClient.ensureQueryData(datasetQueryOptions),
  component: ConsolePage,
})

function ConsolePage() {
  const dataset = useDataset()
  const search = Route.useSearch()
  const scope = scopeFromSearch(search, dataset)
  const period = selectedPeriod(search, dataset)
  const kpis = scopeKpis(dataset, scope, period)
  const flaggedCount = marketsNeedingAttention(dataset, period).length
  const { locale } = search
  const currency = dataset.meta.currency

  const tiles = [
    { label: 'Revenue', value: formatMoney(kpis.actual, { locale, currency, compact: true }) },
    { label: 'Growth vs prior year', value: formatPercent(kpis.growthPct, { locale, signed: true }) },
    { label: 'Forecast attainment', value: formatPercent(kpis.attainmentPct, { locale }) },
    { label: 'Markets needing attention', value: `${flaggedCount} of ${dataset.markets.length}` },
  ]

  return (
    <div className="min-h-screen">
      <header className="flex items-center gap-3 border-b border-line bg-surface px-6 py-3">
        <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true">
          <rect width="26" height="26" rx="6" className="fill-ink" />
          <path d="M7 18V11M11 18V8M15 18v-5M19 18V9" stroke="white" strokeWidth="2" strokeLinecap="round" />
        </svg>
        <span className="font-display text-base font-semibold">Market Ops</span>
      </header>

      <main className="mx-auto flex max-w-5xl flex-col gap-6 px-6 py-10">
        <div className="flex flex-col gap-1">
          <nav aria-label="Drill path" className="text-sm text-ink-muted">
            {scopePath(dataset, scope)
              .map((step) => scopeName(dataset, step))
              .join(' › ')}
          </nav>
          <h1 className="font-display text-3xl font-semibold">{scopeName(dataset, scope)}</h1>
          <p className="text-ink-muted">{formatPeriod(period, locale, 'long')}</p>
        </div>

        <dl className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {tiles.map((tile) => (
            <div
              key={tile.label}
              className="flex flex-col gap-1 rounded-lg border border-line bg-surface p-4"
            >
              <dt className="text-xs font-semibold text-ink-muted">{tile.label}</dt>
              <dd className="font-display text-2xl font-semibold tabular">{tile.value}</dd>
            </div>
          ))}
        </dl>

        <p className="text-sm text-ink-muted">
          The dashboard and the assistant are being built. Try <code>?market=de&amp;period=2026-03</code>.
        </p>
      </main>
    </div>
  )
}
