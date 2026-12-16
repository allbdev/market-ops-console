/** Stories for StatusShape: each status's shape, and all three at a larger size. */
import preview from '../../.storybook/preview'
import { STATUS_STYLES, StatusShape } from './status-shape'

const meta = preview.meta({ component: StatusShape, args: { status: 'on_track' } })

export const OnTrack = meta.story({})
export const AtRisk = meta.story({ args: { status: 'at_risk' } })
export const OffTrack = meta.story({ args: { status: 'off_track' } })

export const AllShapes = meta.story({
  render: () => (
    <ul className="flex gap-4 text-sm">
      {(['on_track', 'at_risk', 'off_track'] as const).map((status) => (
        <li key={status} className="flex items-center gap-1.5">
          <StatusShape status={status} size={20} />
          {STATUS_STYLES[status].label}
        </li>
      ))}
    </ul>
  ),
})
