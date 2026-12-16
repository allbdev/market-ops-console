/** Stories for DrillLink: a text link styled as in the tables, and a plain one. */
import { expect, fn } from 'storybook/test'
import preview from '../../.storybook/preview'
import { hrefForScope } from '#/test/drill-href'
import { DrillLink } from './drill-link'

const meta = preview.meta({
  component: DrillLink,
  args: {
    scope: { level: 'market', marketId: 'de' },
    actions: { hrefForScope, drillTo: fn(), selectPeriod: fn(), showScopeAt: fn() },
    children: 'Germany',
    className: 'text-action hover:text-action-hover hover:underline',
  },
})

export const TableLink = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('link', { name: 'Germany' }))
    await expect(args.actions.drillTo).toHaveBeenCalledWith({ level: 'market', marketId: 'de' })
  },
})

export const Unstyled = meta.story({
  args: { className: undefined, children: 'Europe', scope: { level: 'region', regionId: 'eu' } },
})
