/** Stories for AskedAbout: the note under a question bubble, for a market and the portfolio. */
import preview from '../../.storybook/preview'
import { AskedAbout } from './asked-about'
import { UserQuestion } from './user-question'

const meta = preview.meta({
  component: AskedAbout,
  args: { label: 'Germany, May 2026' },
  decorators: [
    (Story) => (
      <div className="flex w-[380px] flex-col gap-3 bg-surface p-5">
        <UserQuestion question="How is this market doing?" />
        <Story />
      </div>
    ),
  ],
})

export const Market = meta.story({})
export const Portfolio = meta.story({ args: { label: 'Portfolio, May 2026' } })
