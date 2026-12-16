/** Tests for CommandPalette: the shortcut, the search, and what each choice does. */
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { dataset } from '#/test/dataset'
import { drillActionSpies } from '#/test/drill-actions'
import { CommandPalette } from './command-palette'

function renderPalette() {
  const actions = drillActionSpies()
  const onModeChange = vi.fn()
  const onOpenAlerts = vi.fn()
  const user = userEvent.setup()
  render(
    <CommandPalette
      dataset={dataset}
      mode="executive"
      actions={actions}
      onModeChange={onModeChange}
      onOpenAlerts={onOpenAlerts}
    />,
  )
  return { actions, onModeChange, onOpenAlerts, user }
}

describe('CommandPalette', () => {
  it('has a labelled trigger that announces its shortcut', () => {
    renderPalette()
    const trigger = screen.getByRole('button', { name: 'Search markets and products' })
    expect(trigger).toHaveAttribute('aria-keyshortcuts', 'Meta+K Control+K')
  })

  it('opens with Ctrl+K, finds a market by name, and drills into it on Enter', async () => {
    const { actions, user } = renderPalette()
    await user.keyboard('{Control>}k{/Control}')
    const dialog = screen.getByRole('dialog', { name: 'Search markets and products' })

    await user.type(within(dialog).getByRole('combobox'), 'germ')
    await user.keyboard('{Enter}')
    expect(actions.drillTo).toHaveBeenCalledWith({ level: 'market', marketId: 'de' })
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('finds a market by ISO code, and shows products only once the user types', async () => {
    const { user } = renderPalette()
    await user.click(screen.getByRole('button', { name: 'Search markets and products' }))
    expect(screen.queryByRole('group', { name: 'Products' })).not.toBeInTheDocument()

    await user.type(screen.getByRole('combobox'), 'veltrix ger')
    const products = screen.getByRole('group', { name: 'Products' })
    expect(within(products).getAllByRole('option')[0]).toHaveTextContent('Veltrix in Germany')

    await user.clear(screen.getByRole('combobox'))
    await user.type(screen.getByRole('combobox'), 'jpn')
    expect(screen.getAllByRole('option')[0]).toHaveTextContent('Japan')
  })

  it('switches the view and opens the alert rules', async () => {
    const { onModeChange, onOpenAlerts, user } = renderPalette()
    await user.keyboard('{Meta>}k{/Meta}')
    await user.click(screen.getByRole('option', { name: 'Analyst view' }))
    expect(onModeChange).toHaveBeenCalledWith('analyst')

    await user.keyboard('{Meta>}k{/Meta}')
    await user.click(screen.getByRole('option', { name: 'Alert rules' }))
    expect(onOpenAlerts).toHaveBeenCalledOnce()
  })

  it('says when nothing matches', async () => {
    const { user } = renderPalette()
    await user.keyboard('{Control>}k{/Control}')
    await user.type(screen.getByRole('combobox'), 'atlantis')
    expect(screen.getByText('Nothing matches “atlantis”.')).toBeInTheDocument()
  })
})
