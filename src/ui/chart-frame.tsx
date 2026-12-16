/**
 * The card every chart sits in: a heading, optional controls, the chart or its table, and a
 * footnote. Built on `Card`, `Button` and `Skeleton`.
 *
 * It owns three things each chart would otherwise repeat:
 *  - "View as table": every chart has a table alternative (WCAG 1.1.1), one click away and
 *    also useful to sighted users who want exact numbers.
 *  - An error boundary: a chart that crashes is replaced by `ChartCrashed`, which offers the
 *    table, so the numbers stay reachable and the rest of the dashboard keeps working.
 *  - A loading skeleton the same size as the chart, so the layout doesn't jump.
 */
import { TableIcon } from 'lucide-react'
import { useState } from 'react'
import type { ReactNode } from 'react'
import { Button } from './button'
import { Card, CardActions, CardFootnote, CardHeader, CardTitle } from './card'
import { ChartCrashed } from './chart-crashed'
import { ErrorBoundary } from './error-boundary'
import { Skeleton } from './skeleton'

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
  const [showTable, setShowTable] = useState(false)

  return (
    <Card aria-busy={loading} className={className}>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardActions>
          {actions}
          <Button variant="link" size="inline" onClick={() => setShowTable((current) => !current)}>
            <TableIcon aria-hidden="true" className="size-3.5" />
            {showTable ? 'View as chart' : 'View as table'}
          </Button>
        </CardActions>
      </CardHeader>

      {loading ? (
        <Skeleton label={`Loading ${title}`} className="h-64" />
      ) : showTable ? (
        table
      ) : (
        <ErrorBoundary
          section={title}
          fallback={({ reset }) => <ChartCrashed onShowTable={() => setShowTable(true)} onRetry={reset} />}
        >
          {children}
        </ErrorBoundary>
      )}

      {footnote && !loading ? <CardFootnote>{footnote}</CardFootnote> : null}
    </Card>
  )
}
