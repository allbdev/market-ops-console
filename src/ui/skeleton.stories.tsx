/** Stories for Skeleton: a chart-sized block and a line of text. */
import { expect } from 'storybook/test'
import preview from '../../.storybook/preview'
import { Skeleton } from './skeleton'

const meta = preview.meta({
  component: Skeleton,
  args: { label: 'Loading revenue chart', className: 'h-64 w-[520px]' },
})

export const ChartSized = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('status')).toHaveTextContent('Loading revenue chart')
  },
})

export const TextLine = meta.story({ args: { label: 'Loading', className: 'h-4 w-48' } })
