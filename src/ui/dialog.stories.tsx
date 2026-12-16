/** Stories for Dialog: closed with its trigger, and open. The dialog renders over the page. */
import { expect, screen } from 'storybook/test'
import preview from '../../.storybook/preview'
import { Button } from './button'
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from './dialog'

const meta = preview.meta({
  component: Dialog,
  render: (args) => (
    <Dialog {...args}>
      <DialogTrigger asChild>
        <Button variant="outline">Open settings</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogTitle>Settings</DialogTitle>
        <DialogDescription>Change how numbers are shown.</DialogDescription>
      </DialogContent>
    </Dialog>
  ),
})

export const Closed = meta.story({})

export const Open = meta.story({
  args: { defaultOpen: true },
  play: async () => {
    await expect(await screen.findByRole('dialog', { name: 'Settings' })).toBeInTheDocument()
  },
})
