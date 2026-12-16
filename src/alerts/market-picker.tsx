/**
 * MarketPicker: tick the markets an alert rule should watch, grouped by region.
 *
 * Each market is a checkbox named by the market, and the group is named "Markets" and
 * described by its error, so the "choose at least one" message is read out with it.
 */
import type { Dataset } from '#/contract/dataset'
import { Checkbox } from '#/ui/checkbox'
import { Label } from '#/ui/label'

export interface MarketPickerProps {
  dataset: Dataset
  /** The ticked market ids, in the order they were ticked. */
  value: ReadonlyArray<string>
  onChange: (marketIds: Array<string>) => void
  /** Prefix for each checkbox id; the first market's id is `${idPrefix}-<marketId>`. */
  idPrefix: string
  /** Set while the group is invalid: describes the group and marks every box invalid. */
  errorId?: string
}

/** A checkbox per market, under its region's name. */
export function MarketPicker({ dataset, value, onChange, idPrefix, errorId }: MarketPickerProps) {
  const ticked = new Set(value)

  function toggle(marketId: string, checked: boolean) {
    onChange(checked ? [...value, marketId] : value.filter((id) => id !== marketId))
  }

  return (
    <div role="group" aria-label="Markets" aria-describedby={errorId} className="flex flex-col gap-3">
      {dataset.regions.map((region) => {
        const markets = dataset.markets.filter((market) => market.regionId === region.id)
        if (markets.length === 0) return null
        return (
          <div key={region.id} className="flex flex-col gap-2">
            <p className="text-[11px] font-semibold tracking-wide text-ink-muted uppercase">{region.name}</p>
            <div className="grid grid-cols-2 gap-x-3 gap-y-2 sm:grid-cols-3">
              {markets.map((market) => {
                const id = `${idPrefix}-${market.id}`
                return (
                  <div key={market.id} className="flex items-center gap-2">
                    <Checkbox
                      id={id}
                      checked={ticked.has(market.id)}
                      onCheckedChange={(checked) => toggle(market.id, checked === true)}
                      aria-invalid={errorId !== undefined}
                    />
                    <Label htmlFor={id} className="font-normal">
                      {market.name}
                    </Label>
                  </div>
                )
              })}
            </div>
          </div>
        )
      })}
    </div>
  )
}

/** The id of the picker's first checkbox, where the error summary sends focus. */
export function firstMarketCheckboxId(dataset: Dataset, idPrefix: string): string {
  const first = dataset.regions
    .flatMap((region) => dataset.markets.filter((market) => market.regionId === region.id))
    .at(0)
  return `${idPrefix}-${first?.id ?? ''}`
}
