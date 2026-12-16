/** Stories for Switch: off, on, and disabled, each with its label. */
import { expect, fn } from 'storybook/test'
import preview from '../../.storybook/preview'
import { Label } from './label'
import { Switch } from './switch'

const meta = preview.meta({
  component: Switch,
  args: { id: 'story-switch', onCheckedChange: fn() },
  render: (args) => (
    <div className="flex items-center gap-2">
      <Switch {...args} />
      <Label htmlFor="story-switch">Make the next save fail</Label>
    </div>
  ),
})

export const Off = meta.story({})

/** Clicking the switch turns it on. Kept apart from Off, so Off still shows the switch off. */
export const TurnsOn = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('switch', { name: 'Make the next save fail' }))
    await expect(args.onCheckedChange).toHaveBeenCalledWith(true)
  },
})

export const On = meta.story({ args: { defaultChecked: true } })

export const Disabled = meta.story({ args: { disabled: true } })
