/** Stories for PeriodSelect: the latest month, an earlier month, and German month names. */
import { expect, fn } from 'storybook/test'
import preview from '../../.storybook/preview'
import { dataset } from '#/test/dataset'
import { PeriodSelect } from './period-select'

const meta = preview.meta({
  component: PeriodSelect,
  args: { dataset, period: '2026-05', locale: 'en-US', onSelectPeriod: fn() },
})

export const Latest = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.selectOptions(canvas.getByRole('combobox', { name: 'Period' }), '2026-03')
    await expect(args.onSelectPeriod).toHaveBeenCalledWith('2026-03')
  },
})

export const EarlierMonth = meta.story({ args: { period: '2025-11' } })

export const German = meta.story({ args: { locale: 'de-DE' } })
