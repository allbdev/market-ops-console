/**
 * Tests for RiskList: flagged markets worst first, dated anomalies, alert markers, drilling,
 * and the all-clear.
 */
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { marketsNeedingAttention } from '#/domain/kpis'
import { NO_ALERTS, seedAlerts } from '#/test/alert-rules'
import { dataset } from '#/test/dataset'
import { drillActionSpies } from '#/test/drill-actions'
import { RiskList } from './risk-list'

describe('RiskList', () => {
  it('lists flagged markets worst first, each one drilling in', async () => {
    const user = userEvent.setup()
    const actions = drillActionSpies()
    render(
      <RiskList
        entries={marketsNeedingAttention(dataset, '2026-05')}
        alerts={NO_ALERTS}
        locale="en-US"
        actions={actions}
      />,
    )

    const links = within(screen.getByRole('region', { name: 'Needs attention' })).getAllByRole('link')
    expect(links.map((link) => link.textContent)).toEqual([
      expect.stringContaining('Germany'),
      expect.stringContaining('Spain'),
      expect.stringContaining('Italy'),
      expect.stringContaining('United Kingdom'),
      expect.stringContaining('Brazil'),
      expect.stringContaining('France'),
    ])
    expect(links[0]).toHaveTextContent('Mar 2026: Revenue fell 27% versus the prior month.')

    await user.click(screen.getByRole('link', { name: /Spain/ }))
    expect(actions.drillTo).toHaveBeenCalledWith({ level: 'market', marketId: 'es' })
  })

  it('says so when nothing needs attention', () => {
    render(<RiskList entries={[]} alerts={NO_ALERTS} locale="en-US" actions={drillActionSpies()} />)
    expect(screen.getByText('Every market here is on track.')).toBeInTheDocument()
  })

  it('marks the markets that match an alert rule and names the rules', () => {
    render(
      <RiskList
        entries={marketsNeedingAttention(dataset, '2026-05')}
        alerts={seedAlerts()}
        locale="en-US"
        actions={drillActionSpies()}
      />,
    )
    expect(screen.getByRole('link', { name: /^Germany/ })).toHaveTextContent(
      '2 alerts: matches Shrinking markets (critical), Attainment below 95% (warning)',
    )
    expect(screen.getByRole('link', { name: /^Italy/ })).toHaveTextContent('Alert')
    expect(screen.getByRole('link', { name: /^Brazil/ })).not.toHaveTextContent('Alert')
  })
})
