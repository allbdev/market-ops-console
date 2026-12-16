/** Story for BrandMark: the mark, which drills back to the portfolio. */
import { expect, fn } from 'storybook/test'
import preview from '../../.storybook/preview'
import { hrefForScope } from '#/test/drill-href'
import { BrandMark } from './brand-mark'

const meta = preview.meta({
  component: BrandMark,
  args: { actions: { hrefForScope, drillTo: fn(), selectPeriod: fn(), showScopeAt: fn() } },
})

export const Default = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('link', { name: 'Market Ops' }))
    await expect(args.actions.drillTo).toHaveBeenCalledWith({ level: 'portfolio' })
  },
})
