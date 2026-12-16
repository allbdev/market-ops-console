/** Tests for MapCanvas: one labelled link per market, drilling on click, and scope outlines. */
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import type { Scope } from '#/domain/scope'
import type { MapMetric } from '#/state/view-state'
import { dataset } from '#/test/dataset'
import { drillActionSpies } from '#/test/drill-actions'
import { MapCanvas } from './map-canvas'

function renderCanvas(metric: MapMetric = 'attainment', scope: Scope = { level: 'portfolio' }) {
  const actions = drillActionSpies()
  render(
    <MapCanvas
      dataset={dataset}
      scope={scope}
      period="2026-05"
      metric={metric}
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
})
