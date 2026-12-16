/**
 * Tests for Dashboard as a composition: which sections show at each drill level, and that the
 * map's metric switch reaches the page. Each section has its own tests next to it.
 */
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import type { Scope } from '#/domain/scope'
import type { DashboardMode } from '#/state/view-state'
import { NO_ALERTS } from '#/test/alert-rules'
import { dataset } from '#/test/dataset'
import { drillActionSpies } from '#/test/drill-actions'
import { Dashboard } from './dashboard'

function renderDashboard(scope: Scope, onMapMetricChange = vi.fn(), mode: DashboardMode = 'executive') {
  render(
    <Dashboard
      dataset={dataset}
      scope={scope}
      period="2026-05"
      mode={mode}
      mapMetric="attainment"
      comparedIds={['de', 'gb']}
      alerts={NO_ALERTS}
      locale="en-US"
      actions={drillActionSpies()}
      onMapMetricChange={onMapMetricChange}
      onCompareChange={vi.fn()}
    />,
  )
  return onMapMetricChange
}

const ANALYST_SECTIONS = [
  /^Compare markets/,
  'Year-on-year growth by market and month',
  /^All markets/,
] as const

describe('Dashboard', () => {
  it('shows every section at the portfolio', () => {
    renderDashboard({ level: 'portfolio' })
    expect(screen.getByRole('heading', { level: 1, name: 'Portfolio health' })).toBeInTheDocument()
    expect(screen.getByLabelText('Key figures')).toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Markets by forecast attainment' })).toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Needs attention' })).toBeInTheDocument()
    expect(screen.getByRole('region', { name: /^Portfolio revenue/ })).toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Regions' })).toBeInTheDocument()
  })

  it('drops the breakdown for a product, which has nothing below it', () => {
    renderDashboard({ level: 'product', marketId: 'de', productId: 'veltrix' })
    expect(screen.getByRole('heading', { level: 1, name: 'Veltrix' })).toBeInTheDocument()
    expect(screen.queryByRole('region', { name: /^Products in/ })).not.toBeInTheDocument()
  })

  it('passes the map’s metric switch up to the page', async () => {
    const user = userEvent.setup()
    const onMapMetricChange = renderDashboard({ level: 'portfolio' })
    await user.click(screen.getByRole('radio', { name: 'Share' }))
    expect(onMapMetricChange).toHaveBeenCalledWith('share')
  })

  it('keeps the executive view short: no radar, heat map or markets table', () => {
    renderDashboard({ level: 'portfolio' })
    for (const name of ANALYST_SECTIONS) {
      expect(screen.queryByRole('region', { name })).not.toBeInTheDocument()
    }
  })

  it('adds the radar, heat map and markets table in the analyst view', () => {
    renderDashboard({ level: 'portfolio' }, vi.fn(), 'analyst')
    for (const name of ANALYST_SECTIONS) {
      expect(screen.getByRole('region', { name })).toBeInTheDocument()
    }
  })
})
