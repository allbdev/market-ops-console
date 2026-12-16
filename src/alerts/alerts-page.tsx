/**
 * AlertsPage: the body of `/alerts`: the "New rule" form beside the list of saved rules.
 *
 * Saving is optimistic (`useSaveAlertRules`): a new rule shows in the list, marked "Saving",
 * and its markers show on the dashboard before the server answers. If the save fails, the list
 * goes back to what it was and a toast says so, with a Retry button that sends the same rule
 * again. A demo switch makes the next save fail on purpose, to show that path.
 */
import { useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import type { AlertRule, AlertRuleDraft } from '#/contract/alert-rule'
import type { Dataset } from '#/contract/dataset'
import type { SupportedLocale } from '#/domain/format'
import { alertRulesQueryOptions, useAlertRules, useSaveAlertRules } from '#/state/alert-rules'
import { reportError } from '#/observability/report-error'
import { toast } from '#/ui/toaster'
import { AlertRuleForm } from './alert-rule-form'
import { AlertRuleList } from './alert-rule-list'
import { FailNextSaveSwitch } from './fail-next-save-switch'

export interface AlertsPageProps {
  dataset: Dataset
  locale: SupportedLocale
  /** Makes rule ids. Tests pass a predictable one. */
  createRuleId?: () => string
}

/** The alert form and the rule list, with optimistic saving and a retry on failure. */
export function AlertsPage({ dataset, locale, createRuleId = () => crypto.randomUUID() }: AlertsPageProps) {
  const rules = useAlertRules()
  const save = useSaveAlertRules()
  const queryClient = useQueryClient()
  const [failNextSave, setFailNextSave] = useState(false)
  const [savingRuleId, setSavingRuleId] = useState<string | null>(null)

  /** Adds `rule` to the list as it is now (not as it was when a toast was shown) and saves it. */
  function saveRule(rule: AlertRule, simulateFailure: boolean) {
    const current = queryClient.getQueryData(alertRulesQueryOptions.queryKey) ?? []
    setSavingRuleId(rule.id)
    // mutateAsync, not mutate with callbacks: those only fire for the latest call, and every
    // save needs its own toast.
    save
      .mutateAsync({ rules: [...current, rule], simulateFailure })
      .then(
        () => toast(`Saved "${rule.name}".`),
        (error: unknown) => {
          reportError(error, { feature: 'alerts', simulated: String(simulateFailure) })
          toast(`Couldn't save "${rule.name}". It was removed from the list, nothing else changed.`, {
            action: { label: 'Retry', onClick: () => saveRule(rule, false) },
            duration: 10_000,
          })
        },
      )
      .finally(() => setSavingRuleId((id) => (id === rule.id ? null : id)))
  }

  function createRule(draft: AlertRuleDraft) {
    saveRule({ ...draft, id: createRuleId(), enabled: true }, failNextSave)
    // The switch covers one save only, so a retry goes through.
    setFailNextSave(false)
  }

  return (
    <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <AlertRuleForm
        dataset={dataset}
        locale={locale}
        existingNames={rules.map((rule) => rule.name)}
        onCreate={createRule}
        saving={save.isPending}
        footer={<FailNextSaveSwitch checked={failNextSave} onCheckedChange={setFailNextSave} />}
      />
      <AlertRuleList
        rules={rules}
        dataset={dataset}
        locale={locale}
        savingRuleIds={new Set(savingRuleId === null ? [] : [savingRuleId])}
      />
    </div>
  )
}
