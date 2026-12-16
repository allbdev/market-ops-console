/**
 * Stories for "Needs attention": the full flagged list, with alert markers, one region's, and
 * the all-clear.
 */
import { expect, fn } from 'storybook/test'
import preview from '../../.storybook/preview'
import { attentionInScope } from '#/domain/insights'
import { NO_ALERTS, seedAlerts } from '#/test/alert-rules'
import { dataset } from '#/test/dataset'
import { hrefForScope } from '#/test/drill-href'
import { RiskList } from './risk-list'

const meta = preview.meta({
  component: RiskList,
  args: {
    entries: attentionInScope(dataset, { level: 'portfolio' }, '2026-05'),
    alerts: NO_ALERTS,
    locale: 'en-US',
    actions: { hrefForScope, drillTo: fn(), selectPeriod: fn(), showScopeAt: fn() },
  },
  decorators: [
    (Story) => (
      <div className="w-[360px]">
        <Story />
      </div>
    ),
  ],
})

export const Flagged = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('link', { name: /Germany/ }))
    await expect(args.actions.drillTo).toHaveBeenCalledWith({ level: 'market', marketId: 'de' })
  },
})

export const WithAlerts = meta.story({
  args: { alerts: seedAlerts() },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('link', { name: /^Germany/ })).toHaveTextContent('2 alerts')
  },
})

export const OneRegion = meta.story({
  args: { entries: attentionInScope(dataset, { level: 'region', regionId: 'latam' }, '2026-05') },
})

export const AllOnTrack = meta.story({
  args: { entries: [] },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Every market here is on track.')).toBeInTheDocument()
  },
})
