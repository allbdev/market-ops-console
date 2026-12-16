/** Stories for SkipLink: hidden until focused, then shown in the top-left corner. */
import { expect } from 'storybook/test'
import preview from '../../.storybook/preview'
import { SkipLink } from './skip-link'

const meta = preview.meta({
  component: SkipLink,
  args: { targetId: 'story-main' },
  render: (args) => (
    <div className="min-h-40 bg-ground p-4">
      <SkipLink {...args} />
      <main id="story-main" tabIndex={-1} className="pt-12 text-sm">
        Main content
      </main>
    </div>
  ),
})

/** Tab once: the link appears, and following it focuses the main content. */
export const Focused = meta.story({
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab()
    const link = canvas.getByRole('link', { name: 'Skip to main content' })
    await expect(link).toHaveFocus()
    await expect(link).toBeVisible()
    await userEvent.keyboard('{Enter}')
    await expect(canvas.getByRole('main')).toHaveFocus()
  },
})
