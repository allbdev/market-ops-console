/**
 * AlertRuleForm: the "New rule" form: name, metric, operator, threshold, scope and severity.
 *
 * React Hook Form holds the values and Zod validates them (`alertRuleDraftSchema`), the same
 * schema the API uses, so the form can't accept a rule the server would refuse. Errors show
 * after the first submit and then update as the user types. A failed submit moves focus to a
 * summary of the problems, with links to each field. A valid submit hands the draft to
 * `onCreate` and clears the form; saving it is the page's job.
 */
import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { Controller, useForm, useWatch } from 'react-hook-form'
import type { FieldErrors } from 'react-hook-form'
import {
  ALERT_METRIC_LABELS,
  AlertMetricSchema,
  AlertOperatorSchema,
  AlertScopeSchema,
  AlertSeveritySchema,
  alertRuleDraftSchema,
  thresholdRangeMessage,
} from '#/contract/alert-rule'
import type { AlertRuleDraft } from '#/contract/alert-rule'
import type { Dataset } from '#/contract/dataset'
import type { SupportedLocale } from '#/domain/format'
import { Button } from '#/ui/button'
import { Card, CardTitle } from '#/ui/card'
import { Input } from '#/ui/input'
import { Label } from '#/ui/label'
import { NativeSelect, NativeSelectOption } from '#/ui/native-select'
import { RadioGroup, RadioGroupItem } from '#/ui/radio-group'
import { ToggleGroup, ToggleGroupItem } from '#/ui/toggle-group'
import { FormErrorSummary } from './form-error-summary'
import type { FormProblem } from './form-error-summary'
import { FormField } from './form-field'
import { firstMarketCheckboxId } from './market-picker'
import { RulePreview } from './rule-preview'
import { ScopeField } from './scope-field'
import { SEVERITY_STYLES } from './severity-badge'

/** Where a new rule starts: the most common rule in this console, attainment below 95%. */
const DEFAULT_DRAFT: AlertRuleDraft = {
  name: '',
  metric: 'attainment',
  operator: 'below',
  threshold: 95,
  scope: { kind: 'all' },
  severity: 'warning',
}

const FIELD_IDS = {
  name: 'alert-name',
  metric: 'alert-metric',
  threshold: 'alert-threshold',
  scope: 'alert-scope',
} as const

const OPERATOR_LABELS = { below: 'Below', above: 'Above' } as const

export interface AlertRuleFormProps {
  dataset: Dataset
  locale: SupportedLocale
  /** Names already saved, so a duplicate is caught before it is sent. */
  existingNames: ReadonlyArray<string>
  /** Called with a valid draft; the form clears itself afterwards. */
  onCreate: (draft: AlertRuleDraft) => void
  /** True while a save is in flight: the submit button waits. */
  saving?: boolean
  /** Extra controls under the fields, such as the "make the next save fail" demo switch. */
  footer?: ReactNode
}

/** The form for a new alert rule, in its own card. */
export function AlertRuleForm({
  dataset,
  locale,
  existingNames,
  onCreate,
  saving = false,
  footer,
}: AlertRuleFormProps) {
  const summaryRef = useRef<HTMLDivElement>(null)
  const form = useForm<AlertRuleDraft>({
    resolver: zodResolver(alertRuleDraftSchema(existingNames)),
    defaultValues: DEFAULT_DRAFT,
    // Focus goes to the error summary instead of the first field, so every problem is heard.
    shouldFocusError: false,
  })
  const { errors, submitCount } = form.formState
  const metric = useWatch({ control: form.control, name: 'metric' })
  const problems = submitCount > 0 ? formProblems(errors, dataset) : []

  // Each failed submit asks for the summary to take focus. React Hook Form bumps `submitCount`
  // (which is what makes the summary appear) only after `onInvalid` has run, so the effect also
  // reruns on `submitCount`: focusing on the failure alone fired before the summary existed.
  const [failedSubmits, setFailedSubmits] = useState(0)
  useEffect(() => {
    if (failedSubmits > 0) summaryRef.current?.focus()
  }, [failedSubmits, submitCount])

  const submit = form.handleSubmit(
    (draft) => {
      onCreate(draft)
      form.reset(DEFAULT_DRAFT)
    },
    () => setFailedSubmits((count) => count + 1),
  )

  return (
    <Card>
      <CardTitle>New rule</CardTitle>
      <form noValidate onSubmit={(event) => void submit(event)} className="flex flex-col gap-4">
        <FormErrorSummary ref={summaryRef} problems={problems} />

        <FormField
          id={FIELD_IDS.name}
          label="Name"
          hint="Shown in the rule list and on the dashboard markers."
          error={errors.name?.message}
        >
          {(control) => <Input {...control} autoComplete="off" {...form.register('name')} />}
        </FormField>

        <div className="flex flex-wrap items-start gap-4">
          <NativeSelect label="Metric" id={FIELD_IDS.metric} {...form.register('metric')}>
            {AlertMetricSchema.options.map((option) => (
              <NativeSelectOption key={option} value={option}>
                {ALERT_METRIC_LABELS[option]}
              </NativeSelectOption>
            ))}
          </NativeSelect>
          <Controller
            control={form.control}
            name="operator"
            render={({ field }) => (
              <div className="flex items-center gap-1.5 text-xs text-ink-muted">
                <span aria-hidden="true">Is</span>
                <ToggleGroup
                  aria-label="Operator"
                  options={AlertOperatorSchema.options}
                  value={field.value}
                  onValueChange={field.onChange}
                >
                  {AlertOperatorSchema.options.map((option) => (
                    <ToggleGroupItem key={option} value={option}>
                      {OPERATOR_LABELS[option]}
                    </ToggleGroupItem>
                  ))}
                </ToggleGroup>
              </div>
            )}
          />
        </div>

        <FormField
          id={FIELD_IDS.threshold}
          label="Threshold (%)"
          hint={thresholdRangeMessage(metric)}
          error={errors.threshold?.message}
        >
          {(control) => (
            // The width sits on a wrapper: the suffix is placed inside the input's own box.
            <div className="w-32">
              <Input
                {...control}
                type="number"
                inputMode="decimal"
                step="0.1"
                suffix="%"
                {...form.register('threshold', { valueAsNumber: true })}
              />
            </div>
          )}
        </FormField>

        <Controller
          control={form.control}
          name="scope"
          render={({ field }) => (
            <ScopeField
              dataset={dataset}
              value={field.value}
              onChange={field.onChange}
              idPrefix={FIELD_IDS.scope}
              error={scopeError(errors)}
            />
          )}
        />

        <Controller
          control={form.control}
          name="severity"
          render={({ field }) => (
            <fieldset className="flex flex-col gap-2.5">
              <legend className="mb-1.5 text-[13px] font-medium">Severity</legend>
              <RadioGroup
                aria-label="Severity"
                value={field.value}
                onValueChange={field.onChange}
                className="flex flex-wrap gap-x-4 gap-y-2"
              >
                {AlertSeveritySchema.options.map((option) => {
                  const id = `alert-severity-${option}`
                  const { label, icon: Icon } = SEVERITY_STYLES[option]
                  return (
                    <div key={option} className="flex items-center gap-2">
                      <RadioGroupItem id={id} value={option} />
                      <Label htmlFor={id} className="font-normal">
                        <Icon aria-hidden="true" className="size-3.5" />
                        {label}
                      </Label>
                    </div>
                  )
                })}
              </RadioGroup>
            </fieldset>
          )}
        />

        <LivePreview form={form} dataset={dataset} locale={locale} />

        {footer}

        <div>
          <Button type="submit" variant="primary" disabled={saving}>
            {saving ? 'Saving…' : 'Create rule'}
          </Button>
        </div>
      </form>
    </Card>
  )
}

/** The preview, fed by the form's current values; incomplete values show the "finish" hint. */
function LivePreview({
  form,
  dataset,
  locale,
}: {
  form: ReturnType<typeof useForm<AlertRuleDraft>>
  dataset: Dataset
  locale: SupportedLocale
}) {
  const [metric, operator, threshold, scope] = useWatch({
    control: form.control,
    name: ['metric', 'operator', 'threshold', 'scope'],
  })
  const parsedScope = AlertScopeSchema.safeParse(scope)
  const rule =
    Number.isFinite(threshold) && parsedScope.success
      ? { metric, operator, threshold, scope: parsedScope.data }
      : null
  return <RulePreview dataset={dataset} rule={rule} period={dataset.meta.latestPeriod} locale={locale} />
}

/** The scope's message: an empty region choice or an empty market list. */
function scopeError(errors: FieldErrors<AlertRuleDraft>): string | undefined {
  const scopeErrors = errors.scope
  if (scopeErrors === undefined) return undefined
  return (
    messageAt(scopeErrors, 'regionId') ??
    messageAt(scopeErrors, 'marketIds') ??
    scopeErrors.message ??
    undefined
  )
}

/**
 * Reads `errors[key].message`. React Hook Form types the errors of a union (the scope) too
 * loosely to read a branch's field directly, so this checks the shape at run time instead.
 */
function messageAt(errors: object, key: string): string | undefined {
  const entry: unknown = Object.getOwnPropertyDescriptor(errors, key)?.value
  if (typeof entry !== 'object' || entry === null || !('message' in entry)) return undefined
  return typeof entry.message === 'string' ? entry.message : undefined
}

/** Every current error as a summary item, in the order the fields appear. */
function formProblems(errors: FieldErrors<AlertRuleDraft>, dataset: Dataset): Array<FormProblem> {
  const problems: Array<FormProblem> = []
  if (errors.name?.message) problems.push({ fieldId: FIELD_IDS.name, message: errors.name.message })
  if (errors.threshold?.message)
    problems.push({ fieldId: FIELD_IDS.threshold, message: errors.threshold.message })
  const scopeMessage = scopeError(errors)
  if (scopeMessage !== undefined) {
    const fieldId =
      errors.scope !== undefined && messageAt(errors.scope, 'marketIds') !== undefined
        ? firstMarketCheckboxId(dataset, `${FIELD_IDS.scope}-market`)
        : `${FIELD_IDS.scope}-region`
    problems.push({ fieldId, message: scopeMessage })
  }
  return problems
}
