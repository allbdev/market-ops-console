/** Stories for SortableHeader: unsorted, ascending and descending, in a real table header. */
import { expect, fn } from 'storybook/test'
import preview from '../../.storybook/preview'
import { SortableHeader } from './sortable-header'

const meta = preview.meta({
  component: SortableHeader,
  args: { label: 'Revenue', direction: 'none', onSort: fn(), align: 'end' },
  decorators: [
    (Story) => (
      <table className="w-60 bg-surface">
        <thead className="bg-surface-subtle text-xs">
          <tr>
            <Story />
          </tr>
        </thead>
      </table>
    ),
  ],
})

export const Unsorted = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Revenue' }))
    await expect(args.onSort).toHaveBeenCalledOnce()
  },
})

export const Ascending = meta.story({ args: { direction: 'ascending' } })

export const Descending = meta.story({ args: { direction: 'descending' } })

export const TextColumn = meta.story({ args: { label: 'Market', align: 'start', direction: 'ascending' } })
