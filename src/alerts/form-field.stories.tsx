/** Stories for FormField: plain, with a hint, and with an error. */
import preview from '../../.storybook/preview'
import { Input } from '#/ui/input'
import { FormField } from './form-field'

const meta = preview.meta({
  component: FormField,
  args: { id: 'rule-name', label: 'Name', children: (control) => <Input {...control} /> },
  decorators: [
    (Story) => (
      <div className="w-[320px] bg-surface p-4">
        <Story />
      </div>
    ),
  ],
})

export const Plain = meta.story({})
export const WithHint = meta.story({ args: { hint: 'Shown in the rule list and on the markers.' } })
export const WithError = meta.story({
  args: { hint: 'Shown in the rule list and on the markers.', error: 'Give the rule a name' },
})
