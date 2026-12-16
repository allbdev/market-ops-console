/** Stories for AlertMarker: one rule per severity, two rules, and the compact table form. */
import { expect } from 'storybook/test'
import preview from '../../.storybook/preview'
import { seedAlerts } from '#/test/alert-rules'
import { AlertMarker } from './alert-marker'

const alerts = seedAlerts()
const germany = alerts.get('de') ?? []
const italy = alerts.get('it') ?? []
const spain = alerts.get('es') ?? []

const meta = preview.meta({ component: AlertMarker, args: { alerts: germany } })

export const TwoRules = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByText('2 alerts')).toBeInTheDocument()
  },
})

export const Warning = meta.story({ args: { alerts: italy } })

export const Critical = meta.story({ args: { alerts: spain } })

export const Compact = meta.story({ args: { alerts: germany, compact: true } })
