/** Stories for FailNextSaveSwitch: off and on. */
import { fn } from 'storybook/test'
import preview from '../../.storybook/preview'
import { FailNextSaveSwitch } from './fail-next-save-switch'

const meta = preview.meta({
  component: FailNextSaveSwitch,
  args: { checked: false, onCheckedChange: fn() },
  decorators: [
    (Story) => (
      <div className="w-[380px] bg-surface p-4">
        <Story />
      </div>
    ),
  ],
})

export const Off = meta.story({})
export const On = meta.story({ args: { checked: true } })
