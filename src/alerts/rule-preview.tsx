/**
 * RulePreview: what the rule being written would catch, updated as the form changes, so the
 * user can tune a threshold before saving it.
 */
import type { AlertRule } from '#/contract/alert-rule'
import type { Dataset } from '#/contract/dataset'
import type { Period } from '#/contract/period'
import { describeRule, ruleMatches } from '#/domain/alerts'
import type { SupportedLocale } from '#/domain/format'
import { formatPeriod } from '#/domain/format'
import { matchSummary } from './match-summary'

export interface RulePreviewProps {
  dataset: Dataset
  /** The rule so far, or null while the threshold or scope is still incomplete. */
  rule: Pick<AlertRule, 'metric' | 'operator' | 'threshold' | 'scope'> | null
  period: Period
  locale: SupportedLocale
}

/** A small panel: the rule in words, then the markets it would match at `period`. */
export function RulePreview({ dataset, rule, period, locale }: RulePreviewProps) {
  return (
    <div className="flex flex-col gap-1 rounded-lg bg-surface-subtle p-3 text-[13px]">
      <p className="text-xs font-semibold text-ink-secondary">
        Preview, {formatPeriod(period, locale, 'long')}
      </p>
      {rule === null ? (
        <p className="text-ink-muted">Finish the threshold and scope to see what the rule would catch.</p>
      ) : (
        <>
          <p>{describeRule(dataset, rule)}</p>
          <p className="text-ink-secondary">
            {matchSummary(ruleMatches(dataset, rule, period), rule.metric, locale)}
          </p>
        </>
      )}
    </div>
  )
}
