/**
 * The card every chart sits in: a heading, optional controls, the chart or its table, and a
 * footnote.
 *
 * It owns three things each chart would otherwise repeat:
 *  - "View as table": every chart has a table alternative (WCAG 1.1.1), one click away and
 *    also useful to sighted users who want exact numbers.
 *  - An error boundary: a chart that crashes is replaced by a message that offers the table,
 *    so the numbers stay reachable and the rest of the dashboard keeps working.
 *  - A loading skeleton the same size as the chart, so the layout doesn't jump.
 */
import { useId, useState } from 'react'
import type { ReactNode } from 'react'
import { ErrorBoundary } from './error-boundary'

export interface ChartFrameProps {
  title: string
  /** Controls next to the title, such as the map's metric switch. */
  actions?: ReactNode
  /** The chart. Rendered inside an error boundary. */
  children: ReactNode
  /** The same data as a table: the accessible alternative. */
  table: ReactNode
  /** A short line under the chart: how to interact with it, or a caveat about the data. */
  footnote?: ReactNode
  /** Shows a skeleton instead of the chart while its data loads. */
  loading?: boolean
  className?: string
}

/** A titled card for a chart, with a table alternative, an error boundary and a skeleton. */
export function ChartFrame({
  title,
  actions,
  children,
  table,
  footnote,
  loading = false,
  className,
}: ChartFrameProps) {
  const headingId = useId()
  const [showTable, setShowTable] = useState(false)

  return (
    <section
      aria-labelledby={headingId}
      aria-busy={loading}
      className={`flex min-w-0 flex-col gap-3 rounded-xl border border-line bg-surface p-4 ${className ?? ''}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <h2 id={headingId} className="text-[15px] font-semibold">
          {title}
        </h2>
        <div className="flex flex-wrap items-center gap-2">
          {actions}
          <button
            type="button"
            onClick={() => setShowTable((current) => !current)}
            className="flex items-center gap-1.5 rounded-md px-1 py-1.5 text-xs font-medium text-action hover:text-action-hover"
          >
            <TableIcon />
            {showTable ? 'View as chart' : 'View as table'}
          </button>
        </div>
      </div>

      {loading ? (
        <div
          role="status"
          className="flex h-64 animate-pulse items-center justify-center rounded-lg bg-surface-subtle"
        >
          <span className="sr-only">Loading {title}</span>
        </div>
      ) : showTable ? (
        <div className="overflow-x-auto">{table}</div>
      ) : (
        <ErrorBoundary
          fallback={({ reset }) => <ChartCrashed onShowTable={() => setShowTable(true)} reset={reset} />}
        >
          {children}
        </ErrorBoundary>
      )}

      {footnote && !loading ? <p className="text-xs text-ink-muted">{footnote}</p> : null}
    </section>
  )
}

function ChartCrashed({ onShowTable, reset }: { onShowTable: () => void; reset: () => void }) {
  return (
    <div role="alert" className="flex flex-col items-start gap-2 rounded-lg bg-surface-subtle p-4 text-sm">
      <p className="font-semibold">This chart couldn’t be drawn.</p>
      <p className="text-ink-secondary">The numbers are still available as a table.</p>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={onShowTable}
          className="rounded-md bg-action px-3 py-1.5 font-semibold text-white hover:bg-action-hover"
        >
          Show the table
        </button>
        <button
          type="button"
          onClick={reset}
          className="rounded-md border border-line-strong px-3 py-1.5 font-semibold hover:bg-surface"
        >
          Try the chart again
        </button>
      </div>
    </div>
  )
}

function TableIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden="true"
    >
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M3 10h18M3 15h18M9 4v16" />
    </svg>
  )
}
