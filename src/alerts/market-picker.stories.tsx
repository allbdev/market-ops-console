/** Stories for MarketPicker: nothing ticked, a few ticked, and the invalid state. */
import { expect, fn } from 'storybook/test'
import preview from '../../.storybook/preview'
import { dataset } from '#/test/dataset'
import { FieldError } from './form-field'
import { MarketPicker } from './market-picker'

const meta = preview.meta({
  component: MarketPicker,
  args: { dataset, value: [], onChange: fn(), idPrefix: 'market' },
  decorators: [
    (Story) => (
      <div className="w-[440px] bg-surface p-4">
        <Story />
      </div>
    ),
  ],
})

export const NoneTicked = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('checkbox', { name: 'Germany' }))
    await expect(args.onChange).toHaveBeenCalledWith(['de'])
  },
})

export const SomeTicked = meta.story({ args: { value: ['de', 'it', 'gb'] } })

export const Invalid = meta.story({
  args: { errorId: 'markets-error' },
  render: (args) => (
    <div className="flex flex-col gap-2">
      <MarketPicker {...args} />
      <FieldError id="markets-error" message="Choose at least one market" />
    </div>
  ),
})
