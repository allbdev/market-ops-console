/** Stories for Textarea: empty with a placeholder, filled, invalid and disabled. */
import { expect } from 'storybook/test'
import preview from '../../.storybook/preview'
import { Textarea } from './textarea'

const meta = preview.meta({
  component: Textarea,
  args: { 'aria-label': 'Ask about the data', placeholder: 'For example: compare APAC and Europe on growth' },
  decorators: [
    (Story) => (
      <div className="w-[360px]">
        <Story />
      </div>
    ),
  ],
})

export const Empty = meta.story({})

/** Typing fills the field. Kept apart from Empty, so Empty still shows the placeholder. */
export const Typing = meta.story({
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole('textbox'), 'Why did Germany dip?')
    await expect(canvas.getByRole('textbox')).toHaveValue('Why did Germany dip?')
  },
})

export const Filled = meta.story({
  args: { defaultValue: 'Which markets are at risk this quarter, and why?' },
})

export const Invalid = meta.story({ args: { 'aria-invalid': true } })

export const Disabled = meta.story({ args: { disabled: true } })
