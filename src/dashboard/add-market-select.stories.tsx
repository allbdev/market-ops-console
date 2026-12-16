/** Stories for AddMarketSelect: markets to add, and a full comparison. */
import { expect, fn } from 'storybook/test'
import preview from '../../.storybook/preview'
import { AddMarketSelect } from './add-market-select'

const meta = preview.meta({
  component: AddMarketSelect,
  args: {
    options: [
      { marketId: 'es', name: 'Spain' },
      { marketId: 'jp', name: 'Japan' },
      { marketId: 'cn', name: 'China' },
    ],
    full: false,
    onAdd: fn(),
  },
})

export const Default = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.selectOptions(canvas.getByRole('combobox', { name: /Add market/ }), 'cn')
    await expect(args.onAdd).toHaveBeenCalledWith('cn')
  },
})

export const Full = meta.story({
  args: { full: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('combobox', { name: /Add market/ })).toBeDisabled()
  },
})
