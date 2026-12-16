/** Stories for Toaster: a failure toast with a Retry action. */
import { expect, fn } from 'storybook/test'
import preview from '../../.storybook/preview'
import { Button } from './button'
import { Toaster, toast } from './toaster'

const onRetry = fn()

const meta = preview.meta({
  component: Toaster,
  render: () => (
    <div className="h-[260px]">
      <Button
        onClick={() =>
          toast('Couldn’t save “APAC share floor”', {
            description: 'It was removed from the list; nothing else changed.',
            action: { label: 'Retry', onClick: onRetry },
          })
        }
      >
        Show a failure toast
      </Button>
      <Toaster />
    </div>
  ),
})

export const FailureWithRetry = meta.story({
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Show a failure toast' }))
    await expect(await canvas.findByText('Couldn’t save “APAC share floor”')).toBeInTheDocument()
    await userEvent.click(canvas.getByRole('button', { name: 'Retry' }))
    await expect(onRetry).toHaveBeenCalled()
  },
})
