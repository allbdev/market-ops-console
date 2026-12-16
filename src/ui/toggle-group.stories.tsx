/** Stories for ToggleGroup: the segmented look (map metric) and the pill look (view mode). */
import { expect, fn } from 'storybook/test'
import preview from '../../.storybook/preview'
import { ToggleGroup, ToggleGroupItem } from './toggle-group'

const meta = preview.meta({
  component: ToggleGroup,
  args: {
    'aria-label': 'Colour map by',
    value: 'attainment',
    options: ['attainment', 'growth', 'share'],
    onValueChange: fn(),
    variant: 'segmented',
    children: (
      <>
        <ToggleGroupItem value="attainment">Attainment</ToggleGroupItem>
        <ToggleGroupItem value="growth">Growth</ToggleGroupItem>
        <ToggleGroupItem value="share">Share</ToggleGroupItem>
      </>
    ),
  },
})

export const Segmented = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('radio', { name: 'Share' }))
    await expect(args.onValueChange).toHaveBeenCalledWith('share')
  },
})

export const Pill = meta.story({
  args: {
    'aria-label': 'View mode',
    value: 'executive',
    options: ['executive', 'analyst'],
    variant: 'pill',
    children: (
      <>
        <ToggleGroupItem value="executive">Executive</ToggleGroupItem>
        <ToggleGroupItem value="analyst">Analyst</ToggleGroupItem>
      </>
    ),
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('radio', { name: 'Executive' })).toBeChecked()
  },
})
