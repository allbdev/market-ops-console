/** Stories for SeverityBadge: each severity, and all three side by side. */
import preview from '../../.storybook/preview'
import { SeverityBadge } from './severity-badge'

const meta = preview.meta({ component: SeverityBadge, args: { severity: 'warning' } })

export const Warning = meta.story({})
export const Critical = meta.story({ args: { severity: 'critical' } })
export const InfoSeverity = meta.story({ name: 'Info', args: { severity: 'info' } })

export const AllSeverities = meta.story({
  render: () => (
    <div className="flex gap-3 bg-surface p-4">
      <SeverityBadge severity="critical" />
      <SeverityBadge severity="warning" />
      <SeverityBadge severity="info" />
    </div>
  ),
})
