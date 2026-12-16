/** Stories for Label: next to a field. */
import preview from '../../.storybook/preview'
import { Input } from './input'
import { Label } from './label'

const meta = preview.meta({ component: Label, args: { htmlFor: 'story-field', children: 'Rule name' } })

export const WithField = meta.story({
  render: (args) => (
    <div className="flex w-[320px] flex-col gap-1.5">
      <Label {...args} />
      <Input id="story-field" />
    </div>
  ),
})
