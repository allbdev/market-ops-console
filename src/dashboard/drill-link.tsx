/**
 * DrillLink: an HTML link that drills the dashboard into a scope.
 *
 * A real `href` means middle-click, "copy link" and screen-reader link lists all work, while a
 * plain click is handled in the app (see `handleDrillClick`) so the page doesn't reload.
 */
import type { ReactNode } from 'react'
import type { Scope } from '#/domain/scope'
import { handleDrillClick } from './drill'
import type { DrillActions } from './drill'

export interface DrillLinkProps {
  scope: Scope
  actions: DrillActions
  children: ReactNode
  className?: string
  'aria-label'?: string
}

/** A link to `scope`; a plain click drills in place, a modified click opens it elsewhere. */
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
