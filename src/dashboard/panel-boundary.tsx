/**
 * PanelBoundary: the error boundary for a dashboard panel that isn't a chart (charts get theirs
 * from `ChartFrame`). If one panel throws while rendering, only that panel is replaced by a
 * notice with a retry; the other panels and the assistant keep working.
 */
import type { ReactNode } from 'react'
import { ErrorBoundary } from '#/ui/error-boundary'
import { SectionCrashed } from '#/ui/section-crashed'

export interface PanelBoundaryProps {
  /** The panel's name as it reads in a sentence ("risk list"). Also tags the error report. */
  name: string
  children: ReactNode
}

/** Renders `children`, or a "The <name> stopped working" notice with a retry if they throw. */
export function PanelBoundary({ name, children }: PanelBoundaryProps) {
  return (
    <ErrorBoundary section={name} fallback={({ reset }) => <SectionCrashed name={name} onRetry={reset} />}>
      {children}
    </ErrorBoundary>
  )
}
