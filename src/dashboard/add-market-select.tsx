/**
 * AddMarketSelect: the "Add market" picker next to the radar's title. It lists the markets not
 * yet compared and adds the one picked. A native select, so it works with every screen reader
 * and a phone's own picker. It resets to "Choose…" after each pick and is disabled when the
 * comparison is full.
 */
import { NativeSelect, NativeSelectOption } from '#/ui/native-select'

export interface AddMarketOption {
  marketId: string
  name: string
}

export interface AddMarketSelectProps {
  /** The markets that can still be added. */
  options: ReadonlyArray<AddMarketOption>
  /** True when the comparison already holds the maximum number of markets. */
  full: boolean
  onAdd: (marketId: string) => void
}

/** A labelled select that adds a market to the comparison. */
export function AddMarketSelect({ options, full, onAdd }: AddMarketSelectProps) {
  return (
    <NativeSelect
      label="Add market"
      value=""
      disabled={full || options.length === 0}
      title={full ? 'The comparison is full: remove a market first' : undefined}
      onChange={(event) => {
        if (event.target.value !== '') onAdd(event.target.value)
      }}
    >
      <NativeSelectOption value="">{full ? 'Comparison full' : 'Choose…'}</NativeSelectOption>
      {options.map((option) => (
        <NativeSelectOption key={option.marketId} value={option.marketId}>
          {option.name}
        </NativeSelectOption>
      ))}
    </NativeSelect>
  )
}
