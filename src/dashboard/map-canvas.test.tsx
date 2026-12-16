/**
 * Tests for MapCanvas: one labelled link per market, drilling on click, scope outlines, and
 * alert rings with the rule names in the link label.
 */
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import type { Scope } from '#/domain/scope'
import type { MapMetric } from '#/state/view-state'
import { NO_ALERTS, seedAlerts } from '#/test/alert-rules'
import { dataset } from '#/test/dataset'
import { drillActionSpies } from '#/test/drill-actions'
import { MapCanvas } from './map-canvas'

function renderCanvas(
  metric: MapMetric = 'attainment',
  scope: Scope = { level: 'portfolio' },
  alerts: ReturnType<typeof seedAlerts> | typeof NO_ALERTS = NO_ALERTS,
) {
  const actions = drillActionSpies()
  render(
    <MapCanvas
      dataset={dataset}
      scope={scope}
      period="2026-05"
      metric={metric}
      alerts={alerts}
      locale="en-US"
      actions={actions}
    />,
  )
  return actions
}

describe('MapCanvas', () => {
  it('gives every market a link that says its value and status, once', () => {
    renderCanvas()
    expect(
      screen.getByRole('link', { name: 'Germany, forecast attainment 92.2%, off track. Drill in.' }),
    ).toHaveAttribute('href', '/?market=de')
    // 13 markets, each reachable once: Europe's through the inset, the rest on the world map.
    expect(screen.getAllByRole('link', { name: /Drill in\.$/ })).toHaveLength(13)
  })

  // jsdom doesn't turn Enter on an SVG link into a click, as browsers do, so the keyboard
  // path is covered end to end in `tests/e2e/dashboard.spec.ts`.
  it('takes focus and drills into a market on click', async () => {
    const user = userEvent.setup()
    const actions = renderCanvas()
    const japan = screen.getByRole('link', { name: /^Japan,/ })
    japan.focus()
    expect(japan).toHaveFocus()
    await user.click(japan)
    expect(actions.drillTo).toHaveBeenCalledWith({ level: 'market', marketId: 'jp' })
  })

  it('signs growth values in the link names', () => {
    renderCanvas('growth')
    expect(screen.getByRole('link', { name: /^Germany, growth vs prior year [+−-]/ })).toBeInTheDocument()
  })

  it('names the world map by the metric', () => {
    renderCanvas('share')
    expect(screen.getByRole('group', { name: /coloured by market share/i })).toBeInTheDocument()
  })

  it('rings the markets that match an alert rule and names the rules in their label', () => {
    renderCanvas('attainment', { level: 'portfolio' }, seedAlerts())
    expect(
      screen.getByRole('link', {
        name: 'Germany, forecast attainment 92.2%, off track, alert: Shrinking markets, Attainment below 95%. Drill in.',
      }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: /^Spain,.*alert: Shrinking markets\. Drill in\.$/ }),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /^China,.*on track\. Drill in\.$/ })).toBeInTheDocument()
    // Germany, Italy, the United Kingdom and Spain: each ringed once, in the Europe inset.
    expect(document.querySelectorAll('[data-alert-ring]')).toHaveLength(4)
    expect(screen.getByText('Alert rule matched')).toBeInTheDocument()
  })
})
