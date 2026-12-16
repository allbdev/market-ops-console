/** Stories for the top bar: at the portfolio, and drilled in with the analyst mode on. */
import { expect, fn } from 'storybook/test'
import preview from '../../.storybook/preview'
import { dataset } from '#/test/dataset'
import { hrefForScope } from '#/test/drill-href'
import { AppHeader } from './app-header'

const meta = preview.meta({
  component: AppHeader,
  args: {
    dataset,
    scope: { level: 'portfolio' },
    period: '2026-05',
    mode: 'executive',
    locale: 'en-US',
    actions: { hrefForScope, drillTo: fn(), selectPeriod: fn(), showScopeAt: fn() },
    flaggedMarketCount: 4,
    onModeChange: fn(),
    onLocaleChange: fn(),
    onOpenAlerts: fn(),
    replay: { playing: false, outcome: { kind: 'none' }, play: fn(), pause: fn() },
  },
})

export const Portfolio = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.selectOptions(canvas.getByLabelText('Period'), '2026-03')
    await expect(args.actions.selectPeriod).toHaveBeenCalledWith('2026-03')
    await userEvent.selectOptions(canvas.getByLabelText('Format'), 'de-DE')
    await expect(args.onLocaleChange).toHaveBeenCalledWith('de-DE')
    await userEvent.click(canvas.getByRole('radio', { name: 'Analyst' }))
    await expect(args.onModeChange).toHaveBeenCalledWith('analyst')
  },
})

export const DrilledInAnalyst = meta.story({
  args: { scope: { level: 'market', marketId: 'de' }, period: '2026-03', mode: 'analyst' },
})
