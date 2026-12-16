/**
 * AlertRuleItem: one saved rule in the "Active rules" list: its name and severity, what it
 * watches, and which markets it catches right now.
 *
 * A rule that is still being saved is already shown (the save is optimistic) with a "Saving"
 * badge, so the user sees it land at once and knows it isn't confirmed yet.
 */
import { LoaderCircle } from 'lucide-react'
import type { AlertRule } from '#/contract/alert-rule'
import type { Dataset } from '#/contract/dataset'
import type { Period } from '#/contract/period'
import { describeRule, ruleMatches } from '#/domain/alerts'
import type { SupportedLocale } from '#/domain/format'
import { Badge } from '#/ui/badge'
import { matchSummary } from './match-summary'
import { SeverityBadge } from './severity-badge'

export interface AlertRuleItemProps {
  rule: AlertRule
  dataset: Dataset
  /** The month the matches are read at (the latest in the data). */
  period: Period
  locale: SupportedLocale
  /** The rule is shown optimistically and the server hasn't confirmed it yet. */
  saving?: boolean
}

/** A rule as a list item, with its live matches. */
export function AlertRuleItem({ rule, dataset, period, locale, saving = false }: AlertRuleItemProps) {
  const summary = matchSummary(ruleMatches(dataset, rule, period), rule.metric, locale)

  return (
    <li
      className="flex flex-col gap-1.5 border-t border-line py-3 first:border-t-0 first:pt-0"
      aria-busy={saving}
    >
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="text-sm font-semibold">{rule.name}</h3>
        <SeverityBadge severity={rule.severity} />
        {saving ? (
          <Badge variant="quiet">
            <LoaderCircle aria-hidden="true" className="size-3.5 animate-spin motion-reduce:animate-none" />
            Saving
          </Badge>
        ) : null}
      </div>
      <p className="text-[13px] text-ink-secondary">{describeRule(dataset, rule)}</p>
      <p className="text-xs text-ink-muted">
        {saving ? 'Shown straight away (optimistic). ' : null}
        {summary}
      </p>
    </li>
  )
}
