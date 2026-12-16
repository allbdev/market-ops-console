/** Stories for DataCheckNote: one conflict, and several. */
import { expect } from 'storybook/test'
import preview from '../../.storybook/preview'
import { DataCheckNote } from './data-check-note'

const meta = preview.meta({
  component: DataCheckNote,
  args: { conflicts: [{ rule: 'count', message: 'The answer names 3 markets, but the dataset flags 6.' }] },
  decorators: [
    (Story) => (
      <div className="max-w-[420px] p-5">
        <Story />
      </div>
    ),
  ],
})

export const OneConflict = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('complementary', { name: 'Check against the data' })).toBeInTheDocument()
  },
})

export const SeveralConflicts = meta.story({
  args: {
    conflicts: [
      { rule: 'count', message: 'The answer names 3 markets, but the dataset flags 6.' },
      { rule: 'status', message: 'The answer calls Spain on plan, but the dataset marks it at risk.' },
    ],
  },
})
