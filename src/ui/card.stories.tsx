/** Stories for Card: title only, with actions and a footnote. */
import { expect } from 'storybook/test'
import preview from '../../.storybook/preview'
import { Button } from './button'
import { Card, CardActions, CardFootnote, CardHeader, CardTitle } from './card'

const meta = preview.meta({
  component: Card,
  decorators: [
    (Story) => (
      <div className="w-[480px] bg-ground p-4">
        <Story />
      </div>
    ),
  ],
})

export const TitleOnly = meta.story({
  args: {
    children: (
      <>
        <CardTitle>Needs attention</CardTitle>
        <p className="text-sm text-ink-secondary">Every market here is on track.</p>
      </>
    ),
  },
})

export const WithActionsAndFootnote = meta.story({
  args: {
    children: (
      <>
        <CardHeader>
          <CardTitle>Portfolio revenue</CardTitle>
          <CardActions>
            <Button variant="link" size="inline">
              View as table
            </Button>
          </CardActions>
        </CardHeader>
        <div className="h-32 rounded-lg bg-surface-subtle" />
        <CardFootnote>Click a month to show it across the dashboard.</CardFootnote>
      </>
    ),
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('region', { name: 'Portfolio revenue' })).toBeInTheDocument()
  },
})
