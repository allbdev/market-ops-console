/**
 * Stories for the revenue trend: the portfolio, Germany with its March anomaly selected, a
 * region with no anomalies, and the table alternative.
 */
import { expect, fn } from 'storybook/test'
import preview from '../../.storybook/preview'
import { dataset } from '#/test/dataset'
import { hrefForScope } from '#/test/drill-href'
import { RevenueTrend } from './revenue-trend'

const meta = preview.meta({
  component: RevenueTrend,
  args: {
    dataset,
    scope: { level: 'portfolio' },
    period: '2026-05',
    locale: 'en-US',
    actions: { hrefForScope, drillTo: fn(), selectPeriod: fn(), showScopeAt: fn() },
  },
  decorators: [
    (Story) => (
      <div className="w-[900px]">
        <Story />
      </div>
    ),
  ],
})

export const Portfolio = meta.story({})

export const GermanyMarchAnomaly = meta.story({
  args: { scope: { level: 'market', marketId: 'de' }, period: '2026-03' },
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/Revenue fell 27% versus the prior month/)).toBeInTheDocument()
  },
})

export const NoAnomalies = meta.story({ args: { scope: { level: 'region', regionId: 'apac' } } })

export const AsTable = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'View as table' }))
    await userEvent.click(canvas.getByRole('button', { name: 'Jan 2026' }))
    await expect(args.actions.selectPeriod).toHaveBeenCalledWith('2026-01')
  },
})
