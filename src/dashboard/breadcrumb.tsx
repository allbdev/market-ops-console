/**
 * The drill path, e.g. Portfolio › Europe › Germany: every step above the current one is a
 * link back up, and the current step is marked with `aria-current="page"`.
 */
import type { Dataset } from '#/contract/dataset'
import { scopeKey, scopeName, scopePath } from '#/domain/scope'
import type { Scope } from '#/domain/scope'
import type { DrillActions } from './drill'
import { DrillLink } from './drill-link'

export interface BreadcrumbProps {
  dataset: Dataset
  scope: Scope
  actions: DrillActions
}

/** The drill path as a navigation landmark. */
export function Breadcrumb({ dataset, scope, actions }: BreadcrumbProps) {
  const path = scopePath(dataset, scope)
  return (
    <nav aria-label="Drill path">
      <ol className="flex flex-wrap items-center gap-1.5 text-[13px]">
        {path.map((step, index) => {
          const isCurrent = index === path.length - 1
          return (
            <li key={scopeKey(step)} className="flex items-center gap-1.5">
              {index > 0 ? (
                <span aria-hidden="true" className="text-ink-muted">
                  ›
                </span>
              ) : null}
              {isCurrent ? (
                <span aria-current="page" className="font-semibold">
                  {scopeName(dataset, step)}
                </span>
              ) : (
                <DrillLink
                  scope={step}
                  actions={actions}
                  className="text-action hover:text-action-hover hover:underline"
                >
                  {scopeName(dataset, step)}
                </DrillLink>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
