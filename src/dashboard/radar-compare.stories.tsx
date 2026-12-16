/**
 * Stories for RadarCompare: Germany against its European neighbours in March 2026, a single
 * market, a full comparison, and the table alternative.
 */
import { expect, fn } from 'storybook/test'
import preview from '../../.storybook/preview'
import { dataset } from '#/test/dataset'
import { RadarCompare } from './radar-compare'

const meta = preview.meta({
  component: RadarCompare,
  args: {
    dataset,
    period: '2026-03',
    comparedIds: ['de', 'gb', 'fr'],
    locale: 'en-US',
    onCompareChange: fn(),
  },
  decorators: [
    (Story) => (
      <div className="w-[620px]">
        <Story />
      </div>
    ),
  ],
})

export const Default = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.selectOptions(canvas.getByRole('combobox', { name: /Add market/ }), 'it')
    await expect(args.onCompareChange).toHaveBeenCalledWith(['de', 'gb', 'fr', 'it'])
    await userEvent.click(canvas.getByRole('button', { name: 'Remove France from the comparison' }))
    await expect(args.onCompareChange).toHaveBeenCalledWith(['de', 'gb'])
  },
})

export const SingleMarket = meta.story({
  args: { comparedIds: ['de'] },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Remove Germany from the comparison' })).toBeDisabled()
  },
})

export const Full = meta.story({
  args: { comparedIds: ['de', 'gb', 'fr', 'it'] },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('combobox', { name: /Add market/ })).toBeDisabled()
  },
})

export const TableView = meta.story({
  args: { comparedIds: ['de', 'gb', 'fr', 'it'] },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'View as table' }))
    await expect(canvas.getByRole('table', { name: 'Compared markets, March 2026' })).toBeInTheDocument()
  },
})
