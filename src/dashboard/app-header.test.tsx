/** Tests for AppHeader: every control is there and wired to the right callback. */
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { dataset } from '#/test/dataset'
import { drillActionSpies } from '#/test/drill-actions'
import { renderWithRouter } from '#/test/render-with-router'
import { AppHeader } from './app-header'

describe('AppHeader', () => {
  it('wires the drill path, mode, period, format and alerts controls', async () => {
    const user = userEvent.setup()
    const actions = drillActionSpies()
    const onModeChange = vi.fn()
    const onLocaleChange = vi.fn()
    await renderWithRouter(
      <AppHeader
        dataset={dataset}
        scope={{ level: 'market', marketId: 'de' }}
        period="2026-05"
        mode="executive"
        locale="en-US"
        actions={actions}
        flaggedMarketCount={4}
        onModeChange={onModeChange}
        onLocaleChange={onLocaleChange}
        onOpenAlerts={vi.fn()}
        replay={{ playing: false, outcome: { kind: 'none' }, play: vi.fn(), pause: vi.fn() }}
      />,
    )

    expect(screen.getByRole('navigation', { name: 'Drill path' })).toHaveTextContent('Germany')
    await user.click(screen.getByRole('radio', { name: 'Analyst' }))
    expect(onModeChange).toHaveBeenCalledWith('analyst')
    await user.selectOptions(screen.getByRole('combobox', { name: 'Period' }), '2026-03')
    expect(actions.selectPeriod).toHaveBeenCalledWith('2026-03')
    await user.selectOptions(screen.getByRole('combobox', { name: 'Format' }), 'de-DE')
    expect(onLocaleChange).toHaveBeenCalledWith('de-DE')
    expect(screen.getByRole('link', { name: 'Alerts 4 markets flagged' })).toBeInTheDocument()
  })
})
