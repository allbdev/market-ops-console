/**
 * `/`: the console page.
 *
 * The URL is the view state (`state/view-state.ts`): the route validates its search params and
 * strips defaults, and the loader starts the dataset query so the page renders with data on
 * the server. The main area shows the headline numbers for the scope in the URL (the full
 * dashboard replaces it in the next milestone); the assistant sits beside it, behind its own
 * error boundary, and a citation click drills the dashboard into the cited data.
 */
import { createFileRoute, stripSearchParams } from '@tanstack/react-router'
import { ChatPanel } from '#/chat/chat-panel'
import type { ResolvedCitation } from '#/domain/citations'
import { formatMoney, formatPercent, formatPeriod } from '#/domain/format'
import { marketsNeedingAttention, scopeKpis } from '#/domain/kpis'
import { scopeName, scopePath } from '#/domain/scope'
import { datasetQueryOptions, useDataset } from '#/state/dataset-query'
import {
  scopeFromSearch,
  searchForScope,
  selectedPeriod,
  VIEW_SEARCH_DEFAULTS,
  ViewSearchSchema,
} from '#/state/view-state'
import { ErrorBoundary, SectionCrashed } from '#/ui/error-boundary'

export const Route = createFileRoute('/')({
  validateSearch: ViewSearchSchema,
  search: { middlewares: [stripSearchParams(VIEW_SEARCH_DEFAULTS)] },
  loader: ({ context }) => context.queryClient.ensureQueryData(datasetQueryOptions),
  component: ConsolePage,
})

function ConsolePage() {
  const dataset = useDataset()
  const search = Route.useSearch()
  const navigate = Route.useNavigate()
  const scope = scopeFromSearch(search, dataset)
  const period = selectedPeriod(search, dataset)
  const kpis = scopeKpis(dataset, scope, period)
  const flaggedCount = marketsNeedingAttention(dataset, period).length
  const { locale } = search
  const currency = dataset.meta.currency

  // A citation drills the dashboard into exactly what the answer cited: its scope and period.
  const showCitation = (citation: Extract<ResolvedCitation, { status: 'resolved' }>) => {
    void navigate({
      search: (previous) => ({ ...previous, ...searchForScope(citation.scope), period: citation.period }),
    })
  }

  const tiles = [
    { label: 'Revenue', value: formatMoney(kpis.actual, { locale, currency, compact: true }) },
    { label: 'Growth vs prior year', value: formatPercent(kpis.growthPct, { locale, signed: true }) },
    { label: 'Forecast attainment', value: formatPercent(kpis.attainmentPct, { locale }) },
    { label: 'Markets needing attention', value: `${flaggedCount} of ${dataset.markets.length}` },
  ]

  return (
    <div className="flex min-h-screen flex-col lg:h-screen">
      <header className="flex items-center gap-3 border-b border-line bg-surface px-6 py-3">
        <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true">
          <rect width="26" height="26" rx="6" className="fill-ink" />
          <path d="M7 18V11M11 18V8M15 18v-5M19 18V9" stroke="white" strokeWidth="2" strokeLinecap="round" />
        </svg>
        <span className="font-display text-base font-semibold">Market Ops</span>
      </header>

      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <main className="flex min-w-0 flex-1 flex-col gap-6 overflow-y-auto px-6 py-10">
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
            The dashboard is being built. Ask the assistant a question, then click a piece of evidence to
            drill in.
          </p>
        </main>

        <div className="flex min-h-[640px] flex-col border-t border-line lg:min-h-0 lg:w-[440px] lg:shrink-0 lg:border-t-0 lg:border-l">
          <ErrorBoundary fallback={({ reset }) => <SectionCrashed name="assistant" reset={reset} />}>
            <ChatPanel
              dataset={dataset}
              locale={locale}
              contextLabel={`${scopeName(dataset, scope)}, ${formatPeriod(period, locale)}`}
              onSelectCitation={showCitation}
            />
          </ErrorBoundary>
        </div>
      </div>
    </div>
  )
}
