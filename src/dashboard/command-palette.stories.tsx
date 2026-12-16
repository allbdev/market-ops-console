/**
 * Stories for CommandPalette: the closed trigger, open, filtered to a market, and no matches.
 * The palette is a dialog, so it renders over the page rather than inside the story canvas.
 */
import { expect, fn, screen } from 'storybook/test'
import preview from '../../.storybook/preview'
import { dataset } from '#/test/dataset'
import { hrefForScope } from '#/test/drill-href'
import { CommandPalette } from './command-palette'

const meta = preview.meta({
  component: CommandPalette,
  args: {
    dataset,
    mode: 'executive',
    actions: { hrefForScope, drillTo: fn(), selectPeriod: fn(), showScopeAt: fn() },
    onModeChange: fn(),
    onOpenAlerts: fn(),
  },
})

export const Closed = meta.story({})

export const Open = meta.story({
  args: { defaultOpen: true },
  play: async () => {
    await expect(
      await screen.findByRole('dialog', { name: 'Search markets and products' }),
    ).toBeInTheDocument()
  },
})

/** Typing "germ" puts Germany first; Enter drills into it. */
export const Filtered = meta.story({
  args: { defaultOpen: true },
  play: async ({ userEvent, args }) => {
    await userEvent.type(await screen.findByRole('combobox'), 'germ')
    await expect(screen.getAllByRole('option')[0]).toHaveTextContent('Germany')
    await userEvent.keyboard('{Enter}')
    await expect(args.actions.drillTo).toHaveBeenCalledWith({ level: 'market', marketId: 'de' })
  },
})

export const NoResults = meta.story({
  args: { defaultOpen: true },
  play: async ({ userEvent }) => {
    await userEvent.type(await screen.findByRole('combobox'), 'atlantis')
    await expect(screen.getByText('Nothing matches “atlantis”.')).toBeInTheDocument()
  },
})
