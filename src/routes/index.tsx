/**
 * `/`: the console page.
 *
 * The URL is the view state (`state/view-state.ts`): the route validates its search params and
 * strips defaults, and the loader starts the dataset query so the page renders with data on
 * the server. This component reads the URL, turns it into a scope and period, and hands the
 * dashboard a `DrillActions` object that writes back to the URL. The assistant sits beside
 * the dashboard behind its own error boundary; a citation click drills into the cited data.
 *
 * History: drilling and picking a period push a history entry, so back and forward walk the
 * drill path. Display toggles (mode, map metric, number format) replace the entry instead,
 * so the back button isn't filled with toggle clicks. A drill also scrolls the dashboard column
 * back to the top, and Back restores where it was (see `scrollToTopSelectors` in `router.tsx`).
 */
import { createFileRoute, stripSearchParams, useRouter } from '@tanstack/react-router'
import type { ErrorComponentProps } from '@tanstack/react-router'
import { ChatPanel } from '#/chat/chat-panel'
import type { Period } from '#/contract/period'
import { AppHeader } from '#/dashboard/app-header'
import { Dashboard } from '#/dashboard/dashboard'
import { alertsByMarket } from '#/domain/alerts'
import { comparedMarketIds } from '#/domain/compare'
import type { DrillActions } from '#/dashboard/drill'
import type { ResolvedCitation } from '#/domain/citations'
import { formatPeriod } from '#/domain/format'
import { scopeLongName } from '#/domain/scope'
import type { Scope } from '#/domain/scope'
import { useReplay } from '#/dashboard/use-replay'
import { alertRulesQueryOptions, useAlertRules } from '#/state/alert-rules'
import { datasetQueryOptions, useDataset } from '#/state/dataset-query'
import {
  scopeFromSearch,
  searchForScope,
  selectedPeriod,
  VIEW_SEARCH_DEFAULTS,
  ViewSearchSchema,
} from '#/state/view-state'
import type { ViewSearch } from '#/state/view-state'
import { ErrorBoundary } from '#/ui/error-boundary'
import { SectionCrashed } from '#/ui/section-crashed'
import { PageLoadFailed } from '#/ui/page-load-failed'
import { Skeleton } from '#/ui/skeleton'
import { SkipLink } from '#/ui/skip-link'

export const Route = createFileRoute('/')({
  validateSearch: ViewSearchSchema,
  search: { middlewares: [stripSearchParams(VIEW_SEARCH_DEFAULTS)] },
  // Both queries start together, so the alert markers don't wait for the dataset or vice versa.
  loader: ({ context }) =>
    Promise.all([
      context.queryClient.ensureQueryData(datasetQueryOptions),
      context.queryClient.ensureQueryData(alertRulesQueryOptions),
    ]),
  // Shown when the loader fails (the dataset or the rules didn't load). Retrying reruns it.
  errorComponent: DashboardLoadFailed,
  // Only on a client-side visit whose data isn't cached yet; the first visit is server-rendered.
  pendingComponent: () => <Skeleton label="Loading the dashboard" className="m-6 h-[70vh]" />,
  component: ConsolePage,
})

function ConsolePage() {
  const dataset = useDataset()
  const alertRules = useAlertRules()
  const search = Route.useSearch()
  const navigate = Route.useNavigate()
  const router = useRouter()
  const scope = scopeFromSearch(search, dataset)
  const period = selectedPeriod(search, dataset)
  const { locale } = search
  // Computed once: the dashboard draws the markers and the header counts the flagged markets.
  const alerts = alertsByMarket(dataset, alertRules, period)

  // Only a drill starts the dashboard from the top: after picking a month or flipping a toggle
  // the user is looking at what they just clicked, so the column keeps its place.
  const updateView = (change: Partial<ViewSearch>, { replace = false, resetScroll = false } = {}) => {
    void navigate({ search: (previous) => ({ ...previous, ...change }), replace, resetScroll })
  }

  const actions: DrillActions = {
    hrefForScope: (target: Scope) =>
      router.buildLocation({ to: '/', search: (previous) => ({ ...previous, ...searchForScope(target) }) })
        .href,
    drillTo: (target: Scope) => updateView(searchForScope(target), { resetScroll: true }),
    selectPeriod: (target: Period) => updateView({ period: target }),
    showScopeAt: (target: Scope, targetPeriod: Period) =>
      updateView({ ...searchForScope(target), period: targetPeriod }, { resetScroll: true }),
  }

  // The replay changes only the month, replacing the history entry, so Back after a replay
  // returns to where the user was before it, not to each month it showed.
  const replay = useReplay({
    periods: dataset.meta.periods,
    period,
    onStep: (month) => updateView({ period: month }, { replace: true }),
  })

  // A citation drills the dashboard into exactly what the answer cited: its scope and period.
  const showCitation = (citation: Extract<ResolvedCitation, { status: 'resolved' }>) => {
    actions.showScopeAt(citation.scope, citation.period)
  }

  return (
    <div className="flex min-h-screen flex-col lg:h-screen">
      <SkipLink targetId="dashboard" />
      <AppHeader
        dataset={dataset}
        scope={scope}
        period={period}
        mode={search.mode}
        locale={locale}
        actions={actions}
        flaggedMarketCount={alerts.size}
        onModeChange={(mode) => updateView({ mode }, { replace: true })}
        onLocaleChange={(nextLocale) => updateView({ locale: nextLocale }, { replace: true })}
        onOpenAlerts={() => void router.navigate({ to: '/alerts', search: (previous) => previous })}
        replay={replay}
      />

      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        {/* Each column scrolls on its own and is `relative`, so absolutely positioned content
            (screen-reader-only captions, tooltips) stays inside it instead of stretching the
            page below the layout. */}
        <main
          id="dashboard"
          data-scroll-restoration-id="dashboard"
          tabIndex={-1}
          className="relative min-w-0 flex-1 overflow-y-auto px-6 py-6 outline-none"
        >
          <Dashboard
            dataset={dataset}
            scope={scope}
            period={period}
            mode={search.mode}
            alerts={alerts}
            mapMetric={search.mapMetric}
            comparedIds={comparedMarketIds(dataset, search.compare, scope, period)}
            locale={locale}
            actions={actions}
            onMapMetricChange={(mapMetric) => updateView({ mapMetric }, { replace: true })}
            onCompareChange={(compare) => updateView({ compare }, { replace: true })}
            replaying={replay.playing}
          />
        </main>

        <div className="relative flex min-h-[640px] flex-col border-t border-line lg:min-h-0 lg:w-[440px] lg:shrink-0 lg:border-t-0 lg:border-l">
          <ErrorBoundary
            section="assistant"
            fallback={({ reset }) => <SectionCrashed name="assistant" onRetry={reset} />}
          >
            <ChatPanel
              dataset={dataset}
              locale={locale}
              contextLabel={`${scopeLongName(dataset, scope)}, ${formatPeriod(period, locale)}`}
              context={{ scope, period }}
              onSelectCitation={showCitation}
            />
          </ErrorBoundary>
        </div>
      </div>
    </div>
  )
}

/** The route's error state: its data didn't load. Try again reruns the loader. */
function DashboardLoadFailed({ reset }: ErrorComponentProps) {
  const router = useRouter()
  return (
    <PageLoadFailed
      what="the market data"
      onRetry={() => {
        reset()
        void router.invalidate()
      }}
    />
  )
}
