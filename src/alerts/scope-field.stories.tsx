/** Stories for ScopeField: all markets, one region, picked markets, and the invalid state. */
import { useState } from 'react'
import { fn } from 'storybook/test'
import preview from '../../.storybook/preview'
import type { AlertScope } from '#/contract/alert-rule'
import { dataset } from '#/test/dataset'
import { ScopeField } from './scope-field'

const meta = preview.meta({
  component: ScopeField,
  args: { dataset, value: { kind: 'all' }, onChange: fn(), idPrefix: 'scope' },
  // Holds the value, so the story behaves like the form when clicked.
  render: function Render(args) {
    const [scope, setScope] = useState<AlertScope>(args.value)
    return (
      <div className="w-[460px] bg-surface p-4">
        <ScopeField
          {...args}
          value={scope}
          onChange={(next) => {
            setScope(next)
            args.onChange(next)
          }}
        />
      </div>
    )
  },
})

export const AllMarkets = meta.story({})
export const OneRegion = meta.story({ args: { value: { kind: 'region', regionId: 'eu' } } })
export const PickedMarkets = meta.story({ args: { value: { kind: 'markets', marketIds: ['de', 'it'] } } })
export const RegionMissing = meta.story({
  args: { value: { kind: 'region', regionId: '' }, error: 'Choose a region' },
})
