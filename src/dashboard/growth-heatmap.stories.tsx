/** Stories for GrowthHeatmap: the portfolio at the latest month, Germany's dip, and the keyboard. */
import { expect, fn } from 'storybook/test'
import preview from '../../.storybook/preview'
import { dataset } from '#/test/dataset'
import { hrefForScope } from '#/test/drill-href'
import { GrowthHeatmap } from './growth-heatmap'

const meta = preview.meta({
  component: GrowthHeatmap,
  args: {
    dataset,
    scope: { level: 'portfolio' },
    period: '2026-05',
    locale: 'en-US',
    actions: { hrefForScope, drillTo: fn(), selectPeriod: fn(), showScopeAt: fn() },
  },
  decorators: [
    (Story) => (
      <div className="w-[980px]">
        <Story />
      </div>
    ),
  ],
})

export const Portfolio = meta.story({})

export const GermanyMarch2026 = meta.story({
  args: { scope: { level: 'market', marketId: 'de' }, period: '2026-03' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: /^Germany, March 2026/ })).toHaveAttribute(
      'aria-current',
      'true',
    )
  },
})

export const KeyboardNavigation = meta.story({
  args: { scope: { level: 'market', marketId: 'de' }, period: '2026-03' },
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('button', { name: /^Germany, March 2026/ }))
    await userEvent.keyboard('{ArrowDown}{ArrowLeft}')
    await expect(canvas.getByRole('button', { name: /^United Kingdom, February 2026/ })).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    await expect(args.actions.showScopeAt).toHaveBeenLastCalledWith(
      { level: 'market', marketId: 'gb' },
      '2026-02',
    )
  },
})
