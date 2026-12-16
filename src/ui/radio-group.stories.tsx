/** Stories for RadioGroup: three options, a choice by click, and a disabled group. */
import { expect, fn, waitFor } from 'storybook/test'
import preview from '../../.storybook/preview'
import { Label } from './label'
import { RadioGroup, RadioGroupItem } from './radio-group'

const OPTIONS = [
  { value: 'info', label: 'Info' },
  { value: 'warning', label: 'Warning' },
  { value: 'critical', label: 'Critical' },
]

const meta = preview.meta({
  component: RadioGroup,
  args: {
    'aria-label': 'Severity',
    defaultValue: 'warning',
    onValueChange: fn(),
    className: 'flex gap-4',
    children: OPTIONS.map((option) => (
      <div key={option.value} className="flex items-center gap-2">
        <RadioGroupItem id={`story-severity-${option.value}`} value={option.value} />
        <Label htmlFor={`story-severity-${option.value}`}>{option.label}</Label>
      </div>
    )),
  },
})

export const Default = meta.story({})

/** Clicking an option chooses it. Kept apart from Default, so Default still shows Warning chosen. */
export const ChoosingByClick = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('radio', { name: 'Critical' }))
    await expect(args.onValueChange).toHaveBeenCalledWith('critical')
  },
})

export const Disabled = meta.story({ args: { disabled: true } })

export const KeyboardChoice = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('radio', { name: 'Info' }))
    // Radix selects the option that receives focus while an arrow key is down. A real key is
    // held long enough; the simulated one is released at once, so hold it explicitly.
    await userEvent.keyboard('{ArrowRight>}')
    await waitFor(() => expect(canvas.getByRole('radio', { name: 'Warning' })).toBeChecked())
    await userEvent.keyboard('{/ArrowRight}')
    await expect(args.onValueChange).toHaveBeenLastCalledWith('warning')
  },
})
