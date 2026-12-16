/** Stories for Button: every variant and size, disabled, and as a link. */
import { expect, fn } from 'storybook/test'
import { TableIcon } from 'lucide-react'
import preview from '../../.storybook/preview'
import { Button } from './button'

const meta = preview.meta({
  component: Button,
  args: { children: 'Try again', onClick: fn() },
})

export const Primary = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Try again' }))
    await expect(args.onClick).toHaveBeenCalledOnce()
  },
})

export const Outline = meta.story({ args: { variant: 'outline', children: 'Ask again' } })

export const Ghost = meta.story({ args: { variant: 'ghost', children: 'Show details' } })

export const Link = meta.story({
  args: {
    variant: 'link',
    size: 'inline',
    children: (
      <>
        <TableIcon aria-hidden="true" className="size-3.5" />
        View as table
      </>
    ),
  },
})

export const Sizes = meta.story({
  render: () => (
    <div className="flex items-center gap-3">
      <Button size="sm">Small</Button>
      <Button size="md">Medium</Button>
      <Button size="lg">Large</Button>
    </div>
  ),
})

export const Disabled = meta.story({
  args: { disabled: true, children: 'Ask' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Ask' })).toBeDisabled()
  },
})

export const AsLink = meta.story({
  args: { asChild: true, variant: 'outline', children: <a href="#germany">Open Germany</a> },
})
