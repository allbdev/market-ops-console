/** Stories for Checkbox: unchecked, checked, disabled, and toggled from its label. */
import { expect, fn } from 'storybook/test'
import preview from '../../.storybook/preview'
import { Checkbox } from './checkbox'
import { Label } from './label'

const meta = preview.meta({
  component: Checkbox,
  args: { id: 'germany', onCheckedChange: fn() },
  render: (args) => (
    <div className="flex items-center gap-2 bg-surface p-4">
      <Checkbox {...args} />
      <Label htmlFor="germany">Germany</Label>
    </div>
  ),
})

export const Unchecked = meta.story({})

/** Clicking the label ticks the box. Kept apart from Unchecked, so Unchecked still shows an empty box. */
export const ChecksFromLabel = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByText('Germany'))
    await expect(args.onCheckedChange).toHaveBeenCalledWith(true)
  },
})
export const Checked = meta.story({ args: { defaultChecked: true } })
export const Disabled = meta.story({ args: { disabled: true } })
