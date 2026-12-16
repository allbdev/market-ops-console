/** Tests for AppHeader: every control is there and wired to the right callback. */
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { dataset } from '#/test/dataset'
import { drillActionSpies } from '#/test/drill-actions'
import { AppHeader } from './app-header'

describe('AppHeader', () => {
  it('wires the drill path, mode, period and format controls', async () => {
    const user = userEvent.setup()
    const actions = drillActionSpies()
    const onModeChange = vi.fn()
    const onLocaleChange = vi.fn()
    render(
      <AppHeader
        dataset={dataset}
        scope={{ level: 'market', marketId: 'de' }}
        period="2026-05"
        mode="executive"
        locale="en-US"
        actions={actions}
        onModeChange={onModeChange}
        onLocaleChange={onLocaleChange}
      />,
    )

    expect(screen.getByRole('navigation', { name: 'Drill path' })).toHaveTextContent('Germany')
    await user.click(screen.getByRole('radio', { name: 'Analyst' }))
    expect(onModeChange).toHaveBeenCalledWith('analyst')
    await user.selectOptions(screen.getByRole('combobox', { name: 'Period' }), '2026-03')
    expect(actions.selectPeriod).toHaveBeenCalledWith('2026-03')
    await user.selectOptions(screen.getByRole('combobox', { name: 'Format' }), 'de-DE')
    expect(onLocaleChange).toHaveBeenCalledWith('de-DE')
  })
})
