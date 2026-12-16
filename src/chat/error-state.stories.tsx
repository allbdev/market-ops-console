/** Stories for ErrorState: a failure before any text, and one after a partial answer. */
import { expect, fn } from 'storybook/test'
import preview from '../../.storybook/preview'
import { ErrorState } from './error-state'

const meta = preview.meta({
  component: ErrorState,
  args: {
    message: 'Simulated upstream failure: the model service timed out.',
    hadPartialAnswer: false,
    onRetry: fn(),
  },
  decorators: [
    (Story) => (
      <div className="max-w-[420px] bg-surface p-5">
        <Story />
      </div>
    ),
  ],
})

export const NothingGenerated = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Try again' }))
    await expect(args.onRetry).toHaveBeenCalled()
  },
})

export const PartialAnswerSetAside = meta.story({
  args: { hadPartialAnswer: true, message: 'The answer was cut off before it finished.' },
})
