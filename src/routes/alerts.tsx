/**
 * `/alerts`: create alert rules and see the ones saved.
 *
 * It takes the same search params as the console (period, drill, mode, ...) and passes them
 * back through "Back to dashboard", so a round trip here doesn't lose the user's place. The
 * loader starts both queries, like the console's, so the page renders with data on the server.
 */
import { createFileRoute, Link, stripSearchParams, useRouter } from '@tanstack/react-router'
import type { ErrorComponentProps } from '@tanstack/react-router'
import { ArrowLeft } from 'lucide-react'
import { AlertsPage } from '#/alerts/alerts-page'
import { alertRulesQueryOptions } from '#/state/alert-rules'
import { datasetQueryOptions, useDataset } from '#/state/dataset-query'
import { PageLoadFailed } from '#/ui/page-load-failed'
import { Skeleton } from '#/ui/skeleton'
import { SkipLink } from '#/ui/skip-link'
import { VIEW_SEARCH_DEFAULTS, ViewSearchSchema } from '#/state/view-state'

export const Route = createFileRoute('/alerts')({
  validateSearch: ViewSearchSchema,
  search: { middlewares: [stripSearchParams(VIEW_SEARCH_DEFAULTS)] },
  loader: ({ context }) =>
    Promise.all([
      context.queryClient.ensureQueryData(datasetQueryOptions),
      context.queryClient.ensureQueryData(alertRulesQueryOptions),
    ]),
  head: () => ({ meta: [{ title: 'Alert rules · Market Ops Console' }] }),
  // Shown when the loader fails (the dataset or the rules didn't load). Retrying reruns it.
  errorComponent: AlertRulesLoadFailed,
  // Only on a client-side visit whose data isn't cached yet; the first visit is server-rendered.
  pendingComponent: () => <Skeleton label="Loading the alert rules" className="m-6 h-[70vh]" />,
  component: AlertRulesRoute,
})

function AlertRulesRoute() {
  const dataset = useDataset()
  const { locale } = Route.useSearch()

  return (
    <div className="flex min-h-screen flex-col">
      <SkipLink targetId="alerts" />
      <header className="flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-line bg-surface px-6 py-3">
        <Link
          to="/"
          search={(previous) => previous}
          className="flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-[13px] font-medium text-ink-secondary outline-none hover:bg-surface-subtle hover:text-ink focus-visible:ring-2 focus-visible:ring-ring"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          Back to dashboard
        </Link>
        <div>
          <h1 className="font-display text-lg font-semibold">Alert rules</h1>
          <p className="text-xs text-ink-muted">
            Flag markets that cross a threshold. Matches are checked against the latest month in the data.
          </p>
        </div>
      </header>
      <main id="alerts" tabIndex={-1} className="mx-auto w-full max-w-6xl flex-1 px-6 py-6 outline-none">
        <AlertsPage dataset={dataset} locale={locale} />
      </main>
    </div>
  )
}

/** The route's error state: its data didn't load. Try again reruns the loader. */
function AlertRulesLoadFailed({ reset }: ErrorComponentProps) {
  const router = useRouter()
  return (
    <PageLoadFailed
      what="the alert rules"
      onRetry={() => {
        reset()
        void router.invalidate()
      }}
    />
  )
}
