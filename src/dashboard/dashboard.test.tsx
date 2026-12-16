/**
 * Tests for Dashboard as a composition: which sections show at each drill level, and that the
 * map's metric switch reaches the page. Each section has its own tests next to it.
 */
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import type { Scope } from '#/domain/scope'
import { dataset } from '#/test/dataset'
import { drillActionSpies } from '#/test/drill-actions'
import { Dashboard } from './dashboard'

function renderDashboard(scope: Scope, onMapMetricChange = vi.fn()) {
  render(
    <Dashboard
      dataset={dataset}
      scope={scope}
      period="2026-05"
      mapMetric="attainment"
      locale="en-US"
      actions={drillActionSpies()}
      onMapMetricChange={onMapMetricChange}
    />,
  )
  return onMapMetricChange
}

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
})
