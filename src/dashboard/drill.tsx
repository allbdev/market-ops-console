/**
 * Drill-down navigation for dashboard components.
 *
 * Components don't talk to the router. They receive a `DrillActions` object from the page,
 * which keeps them easy to render in tests and stories, and draw real links through
 * `DrillLink`: a real `href` means middle-click, "copy link" and screen-reader link lists all
 * work, while a plain click is handled in the app so the page doesn't reload. Each drill adds
 * a history entry, so the browser's back button walks back up the drill path.
 */
import type { MouseEvent, ReactNode } from 'react'
import type { Period } from '#/contract/period'
import type { Scope } from '#/domain/scope'

export interface DrillActions {
  /** The URL that shows `scope`, keeping the rest of the view (period, mode, locale). */
  hrefForScope: (scope: Scope) => string
  /** Moves the dashboard to `scope`. */
  drillTo: (scope: Scope) => void
  /** Moves the dashboard to another month. */
  selectPeriod: (period: Period) => void
}

/**
 * Click handler for a drill link: lets the browser handle modified clicks (new tab, new
 * window) and handles a plain left click in the app.
 */
export function handleDrillClick(event: MouseEvent, drill: () => void) {
  const modified = event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0
  if (modified) return
  event.preventDefault()
  drill()
}

export interface DrillLinkProps {
  scope: Scope
  actions: DrillActions
  children: ReactNode
  className?: string
  'aria-label'?: string
}

/** An HTML link that drills the dashboard into `scope`. */
export function DrillLink({ scope, actions, children, className, 'aria-label': ariaLabel }: DrillLinkProps) {
  return (
    <a
      href={actions.hrefForScope(scope)}
      onClick={(event) => handleDrillClick(event, () => actions.drillTo(scope))}
      className={className}
      aria-label={ariaLabel}
    >
      {children}
    </a>
  )
}
