/** Stories for Input: empty, filled, with a suffix, invalid and disabled. */
import { expect } from 'storybook/test'
import preview from '../../.storybook/preview'
import { Input } from './input'

const meta = preview.meta({
  component: Input,
  args: { 'aria-label': 'Rule name', placeholder: 'For example: Shrinking markets' },
  decorators: [
    (Story) => (
      <div className="w-[320px]">
        <Story />
      </div>
    ),
  ],
})

export const Empty = meta.story({})

/** Typing fills the field. Kept apart from Empty, so Empty still shows the placeholder. */
export const Typing = meta.story({
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole('textbox'), 'Shrinking markets')
    await expect(canvas.getByRole('textbox')).toHaveValue('Shrinking markets')
  },
})

export const Filled = meta.story({ args: { defaultValue: 'Attainment below 95%' } })

export const WithSuffix = meta.story({
  args: { 'aria-label': 'Threshold, in percent', type: 'number', suffix: '%', defaultValue: 95 },
})

export const Invalid = meta.story({ args: { 'aria-invalid': true, defaultValue: 'Shrinking markets' } })

export const Disabled = meta.story({ args: { disabled: true } })
