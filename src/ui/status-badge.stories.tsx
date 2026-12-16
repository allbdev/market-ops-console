/**
 * Stories for StatusBadge: one per status, plus all three side by side for contrast checks.
 */
import preview from '../../.storybook/preview'
import { StatusBadge } from './status-badge'

const meta = preview.meta({
  component: StatusBadge,
  args: { status: 'on_track' },
})

export const OnTrack = meta.story({ args: { status: 'on_track' } })
export const AtRisk = meta.story({ args: { status: 'at_risk' } })
export const OffTrack = meta.story({ args: { status: 'off_track' } })

export const AllStatuses = meta.story({
  render: () => (
    <div className="flex gap-6 bg-surface p-4">
      <StatusBadge status="on_track" />
      <StatusBadge status="at_risk" />
      <StatusBadge status="off_track" />
    </div>
  ),
})
