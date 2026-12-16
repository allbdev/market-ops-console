/** Stories for TrendTable: the latest month in view, and an earlier one. */
import { expect, fn } from 'storybook/test'
import preview from '../../.storybook/preview'
import { scopeTrend } from '#/domain/kpis'
import { dataset } from '#/test/dataset'
import { TrendTable } from './trend-table'

const meta = preview.meta({
  component: TrendTable,
  args: {
    trend: scopeTrend(dataset, { level: 'market', marketId: 'de' }),
    period: '2026-05',
    locale: 'en-US',
    currency: 'USD',
    onSelectPeriod: fn(),
  },
  decorators: [
    (Story) => (
      <div className="w-[760px] bg-surface p-4">
        <Story />
      </div>
    ),
  ],
})

export const LatestMonth = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Mar 2026' }))
    await expect(args.onSelectPeriod).toHaveBeenCalledWith('2026-03')
  },
})

export const MarchSelected = meta.story({ args: { period: '2026-03' } })
