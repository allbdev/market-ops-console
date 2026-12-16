/**
 * ScopeField: which markets a rule applies to: all of them, one region, or a hand-picked list.
 *
 * The scope is one value with three shapes (see `AlertScopeSchema`). Switching the choice starts
 * that shape empty, so a region picked earlier doesn't linger behind a market list.
 */
import type { AlertScope } from '#/contract/alert-rule'
import type { Dataset } from '#/contract/dataset'
import { NativeSelect, NativeSelectOption } from '#/ui/native-select'
import { Label } from '#/ui/label'
import { RadioGroup, RadioGroupItem } from '#/ui/radio-group'
import { FieldError } from './form-field'
import { MarketPicker } from './market-picker'

type ScopeKind = AlertScope['kind']

const SCOPE_CHOICES: ReadonlyArray<{ kind: ScopeKind; label: string }> = [
  { kind: 'all', label: 'All markets' },
  { kind: 'region', label: 'One region' },
  { kind: 'markets', label: 'Pick markets' },
]

const EMPTY_SCOPES: Record<ScopeKind, AlertScope> = {
  all: { kind: 'all' },
  region: { kind: 'region', regionId: '' },
  markets: { kind: 'markets', marketIds: [] },
}

function isScopeKind(value: string): value is ScopeKind {
  return value in EMPTY_SCOPES
}

export interface ScopeFieldProps {
  dataset: Dataset
  value: AlertScope
  onChange: (scope: AlertScope) => void
  /** Prefix for the field's ids (the region select is `${idPrefix}-region`). */
  idPrefix: string
  /** The message for an empty region or market list, when the form was submitted that way. */
  error?: string
}

/** Radio choices for the scope, then the region select or the market picker when needed. */
export function ScopeField({ dataset, value, onChange, idPrefix, error }: ScopeFieldProps) {
  const errorId = error === undefined ? undefined : `${idPrefix}-error`

  return (
    <fieldset className="flex min-w-0 flex-col gap-2.5">
      <legend className="mb-1.5 text-[13px] font-medium">Applies to</legend>
      <RadioGroup
        aria-label="Applies to"
        value={value.kind}
        onValueChange={(kind) => {
          if (isScopeKind(kind)) onChange(EMPTY_SCOPES[kind])
        }}
        className="flex flex-wrap gap-x-4 gap-y-2"
      >
        {SCOPE_CHOICES.map((choice) => {
          const id = `${idPrefix}-${choice.kind}`
          return (
            <div key={choice.kind} className="flex items-center gap-2">
              <RadioGroupItem id={id} value={choice.kind} />
              <Label htmlFor={id} className="font-normal">
                {choice.label}
              </Label>
            </div>
          )
        })}
      </RadioGroup>

      {value.kind === 'region' ? (
        <NativeSelect
          label="Region"
          id={`${idPrefix}-region`}
          value={value.regionId}
          onChange={(event) => onChange({ kind: 'region', regionId: event.target.value })}
          aria-invalid={errorId !== undefined}
          aria-describedby={errorId}
        >
          <NativeSelectOption value="">Choose a region</NativeSelectOption>
          {dataset.regions.map((region) => (
            <NativeSelectOption key={region.id} value={region.id}>
              {region.name}
            </NativeSelectOption>
          ))}
        </NativeSelect>
      ) : null}

      {value.kind === 'markets' ? (
        <MarketPicker
          dataset={dataset}
          value={value.marketIds}
          onChange={(marketIds) => onChange({ kind: 'markets', marketIds })}
          idPrefix={`${idPrefix}-market`}
          errorId={errorId}
        />
      ) : null}

      <FieldError id={errorId} message={error} />
    </fieldset>
  )
}
