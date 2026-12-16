/** Stories for ChatPanelHeader: the portfolio and a drilled-in market. */
import preview from '../../.storybook/preview'
import { ChatPanelHeader } from './chat-panel-header'

const meta = preview.meta({
  component: ChatPanelHeader,
  args: { contextLabel: 'Portfolio, May 2026' },
  decorators: [
    (Story) => (
      <div className="w-[380px] bg-surface">
        <Story />
      </div>
    ),
  ],
})

export const Portfolio = meta.story({})
export const DrilledIn = meta.story({ args: { contextLabel: 'Germany, Mar 2026' } })
