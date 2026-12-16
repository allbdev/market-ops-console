/** Stories for AlertsLink: markets flagged, and none. */
import preview from '../../.storybook/preview'
import { AlertsLink } from './alerts-link'

const meta = preview.meta({
  component: AlertsLink,
  args: { flaggedMarketCount: 4 },
  decorators: [
    (Story) => (
      <div className="bg-surface p-4">
        <Story />
      </div>
    ),
  ],
})

export const Flagged = meta.story({})
export const NoneFlagged = meta.story({ args: { flaggedMarketCount: 0 } })
