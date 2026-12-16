/** Stories for TrendChart: Germany with its March anomaly selected, and the portfolio. */
import { expect, fn } from 'storybook/test'
import preview from '../../.storybook/preview'
import { scopeTrend } from '#/domain/kpis'
import { dataset } from '#/test/dataset'
import { TrendChart } from './trend-chart'

const meta = preview.meta({
  component: TrendChart,
  args: {
    trend: scopeTrend(dataset, { level: 'market', marketId: 'de' }),
    period: '2026-03',
    locale: 'en-US',
    currency: 'USD',
    anomalyPeriods: new Set(['2026-03']),
    summary: 'Line chart of Germany revenue, with forecast and prior year for comparison.',
    onSelectPeriod: fn(),
  },
  decorators: [
    (Story) => (
      <div className="w-[860px] bg-surface p-4">
        <Story />
      </div>
    ),
  ],
})

export const GermanyMarchAnomaly = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('figure')).toBeInTheDocument()
  },
})

export const Portfolio = meta.story({
  args: {
    trend: scopeTrend(dataset, { level: 'portfolio' }),
    period: '2026-05',
    anomalyPeriods: new Set(),
    summary: 'Line chart of Portfolio revenue, with forecast and prior year for comparison.',
  },
})
