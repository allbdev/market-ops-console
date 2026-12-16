/**
 * AlertRuleList: the "Active rules" card, listing every saved rule with what it catches now.
 * Says why the rules matter (they put markers on the dashboard), and what to do when there are
 * none yet.
 */
import type { AlertRule } from '#/contract/alert-rule'
import type { Dataset } from '#/contract/dataset'
import type { SupportedLocale } from '#/domain/format'
import { Card, CardTitle } from '#/ui/card'
import { AlertRuleItem } from './alert-rule-item'

export interface AlertRuleListProps {
  rules: ReadonlyArray<AlertRule>
  dataset: Dataset
  locale: SupportedLocale
  /** Ids of rules shown optimistically while their save is in flight. */
  savingRuleIds?: ReadonlySet<string>
}

/** The saved rules, each with its matches at the latest period in the data. */
export function AlertRuleList({ rules, dataset, locale, savingRuleIds = new Set() }: AlertRuleListProps) {
  return (
    <Card>
      <CardTitle>Active rules</CardTitle>
      <p className="-mt-1 text-xs text-ink-muted">
        Markets that match get an alert marker on the map, the risk list and the markets table.
      </p>
      {rules.length === 0 ? (
        <p className="text-[13px] text-ink-secondary">No rules yet. Create one with the form.</p>
      ) : (
        <ul aria-label="Alert rules" className="flex flex-col">
          {rules.map((rule) => (
            <AlertRuleItem
              key={rule.id}
              rule={rule}
              dataset={dataset}
              period={dataset.meta.latestPeriod}
              locale={locale}
              saving={savingRuleIds.has(rule.id)}
            />
          ))}
        </ul>
      )}
    </Card>
  )
}
