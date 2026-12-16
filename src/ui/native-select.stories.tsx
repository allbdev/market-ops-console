/** Stories for NativeSelect: a period picker, and disabled. */
import { expect, fn } from 'storybook/test'
import preview from '../../.storybook/preview'
import { NativeSelect, NativeSelectOption } from './native-select'

const meta = preview.meta({
  component: NativeSelect,
  args: {
    label: 'Period',
    defaultValue: '2026-05',
    onChange: fn(),
    children: (
      <>
        <NativeSelectOption value="2026-05">May 2026 (latest)</NativeSelectOption>
        <NativeSelectOption value="2026-04">April 2026</NativeSelectOption>
        <NativeSelectOption value="2026-03">March 2026</NativeSelectOption>
      </>
    ),
  },
})

export const Default = meta.story({})

/** Choosing another month calls onChange. Kept apart from Default, so Default still shows the latest month. */
export const ChoosingAnOption = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.selectOptions(canvas.getByRole('combobox', { name: 'Period' }), '2026-03')
    await expect(args.onChange).toHaveBeenCalled()
  },
})

export const Disabled = meta.story({
  args: { disabled: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('combobox', { name: 'Period' })).toBeDisabled()
  },
})
