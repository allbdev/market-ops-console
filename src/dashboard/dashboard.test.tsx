/**
 * Component tests for the dashboard sections: what each shows at each drill level, and that
 * every way of drilling (map, list, table, breadcrumb, keyboard) reports the right scope.
 */
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import type { Period } from '#/contract/period'
import { marketsNeedingAttention } from '#/domain/kpis'
import { PORTFOLIO } from '#/domain/scope'
import type { Scope } from '#/domain/scope'
import { dataset } from '#/test/dataset'
import { hrefForScope } from '#/test/drill-href'
import { Breadcrumb } from './breadcrumb'
import { BreakdownTable } from './breakdown-table'
import type { DrillActions } from './drill'
import { KpiTiles } from './kpi-tiles'
import { MarketMap } from './market-map'
import { RevenueTrend } from './revenue-trend'
import { RiskList } from './risk-list'

const LATEST = '2026-05'
const GERMANY: Scope = { level: 'market', marketId: 'de' }

function drillActions() {
  return {
    hrefForScope,
    drillTo: vi.fn<(scope: Scope) => void>(),
    selectPeriod: vi.fn<(period: Period) => void>(),
  } satisfies DrillActions
}

describe('KpiTiles', () => {
  it('shows the portfolio’s headline numbers', () => {
    render(
      <KpiTiles
        dataset={dataset}
        scope={PORTFOLIO}
        period={LATEST}
        locale="en-US"
        actions={drillActions()}
      />,
    )
    const tiles = screen.getByLabelText('Key figures')
    expect(tiles).toHaveTextContent('$22.9M')
    expect(tiles).toHaveTextContent('+7.3% vs May 2025')
    expect(tiles).toHaveTextContent('100.4%')
    expect(tiles).toHaveTextContent('6 of 13')
    expect(within(tiles).getByRole('link', { name: 'China' })).toHaveAttribute('href', '/?market=cn')
  })

  it('shows a market’s status and its strongest product', () => {
    render(
      <KpiTiles dataset={dataset} scope={GERMANY} period="2026-03" locale="en-US" actions={drillActions()} />,
    )
    const tiles = screen.getByLabelText('Key figures')
    expect(tiles).toHaveTextContent('Germany status')
    expect(tiles).toHaveTextContent('Off track')
    expect(tiles).toHaveTextContent('Strongest product')
  })

  it('dates the status and the anomaly when looking at an earlier month', () => {
    render(
      <KpiTiles dataset={dataset} scope={GERMANY} period="2026-04" locale="en-US" actions={drillActions()} />,
    )
    const tiles = screen.getByLabelText('Key figures')
    expect(tiles).toHaveTextContent('Germany status, as of May 2026')
    expect(tiles).toHaveTextContent('Mar 2026: Revenue fell 27% versus the prior month.')
  })

  it('shows the month-on-month change for a product', () => {
    const scope: Scope = { level: 'product', marketId: 'de', productId: 'veltrix' }
    render(
      <KpiTiles dataset={dataset} scope={scope} period={LATEST} locale="en-US" actions={drillActions()} />,
    )
    expect(screen.getByLabelText('Key figures')).toHaveTextContent('Change vs previous month')
  })
})

describe('RiskList', () => {
  it('lists flagged markets worst first, each one drilling in', async () => {
    const user = userEvent.setup()
    const actions = drillActions()
    render(<RiskList entries={marketsNeedingAttention(dataset, LATEST)} locale="en-US" actions={actions} />)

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
    render(<RiskList entries={[]} locale="en-US" actions={drillActions()} />)
    expect(screen.getByText('Every market here is on track.')).toBeInTheDocument()
  })
})

describe('Breadcrumb', () => {
  it('links every step above the current one, and marks the current step', async () => {
    const user = userEvent.setup()
    const actions = drillActions()
    render(
      <Breadcrumb
        dataset={dataset}
        scope={{ level: 'product', marketId: 'de', productId: 'veltrix' }}
        actions={actions}
      />,
    )

    const nav = screen.getByRole('navigation', { name: 'Drill path' })
    expect(
      within(nav)
        .getAllByRole('link')
        .map((link) => link.textContent),
    ).toEqual(['Portfolio', 'Europe', 'Germany'])
    expect(within(nav).getByText('Veltrix')).toHaveAttribute('aria-current', 'page')

    await user.click(within(nav).getByRole('link', { name: 'Europe' }))
    expect(actions.drillTo).toHaveBeenCalledWith({ level: 'region', regionId: 'eu' })
  })
})

describe('BreakdownTable', () => {
  it('lists a market’s products, each one drilling in', () => {
    render(
      <BreakdownTable
        dataset={dataset}
        scope={GERMANY}
        period={LATEST}
        locale="en-US"
        actions={drillActions()}
      />,
    )
    const table = screen.getByRole('region', { name: 'Products in Germany' })
    expect(within(table).getByRole('link', { name: 'Veltrix' })).toHaveAttribute(
      'href',
      '/?market=de&product=veltrix',
    )
  })

  it('renders nothing for a product, which has nothing below it', () => {
    const scope: Scope = { level: 'product', marketId: 'de', productId: 'veltrix' }
    const { container } = render(
      <BreakdownTable
        dataset={dataset}
        scope={scope}
        period={LATEST}
        locale="en-US"
        actions={drillActions()}
      />,
    )
    expect(container).toBeEmptyDOMElement()
  })
})

describe('MarketMap', () => {
  function renderMap(actions = drillActions(), onMetricChange = vi.fn()) {
    render(
      <MarketMap
        dataset={dataset}
        scope={PORTFOLIO}
        period={LATEST}
        metric="attainment"
        locale="en-US"
        actions={actions}
        onMetricChange={onMetricChange}
      />,
    )
    return { actions, onMetricChange }
  }

  it('gives every market a link that says its value and status, once', () => {
    renderMap()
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
    const { actions } = renderMap()
    const japan = screen.getByRole('link', { name: /^Japan,/ })
    japan.focus()
    expect(japan).toHaveFocus()
    await user.click(japan)
    expect(actions.drillTo).toHaveBeenCalledWith({ level: 'market', marketId: 'jp' })
  })

  it('switches the metric and offers the data as a table', async () => {
    const user = userEvent.setup()
    const { onMetricChange } = renderMap()
    await user.click(screen.getByRole('button', { name: 'Growth' }))
    expect(onMetricChange).toHaveBeenCalledWith('growth')

    await user.click(screen.getByRole('button', { name: 'View as table' }))
    const table = screen.getByRole('table')
    expect(within(table).getAllByRole('row')).toHaveLength(14)
  })
})

describe('RevenueTrend', () => {
  it('notes the anomalies in view, and selects a month from the table', async () => {
    const user = userEvent.setup()
    const actions = drillActions()
    render(
      <RevenueTrend dataset={dataset} scope={GERMANY} period={LATEST} locale="en-US" actions={actions} />,
    )

    const card = screen.getByRole('region', { name: 'Germany revenue, Jun 2024 to May 2026' })
    expect(card).toHaveTextContent('Mar 2026, Germany: Revenue fell 27% versus the prior month.')

    await user.click(within(card).getByRole('button', { name: 'View as table' }))
    await user.click(within(card).getByRole('button', { name: 'Mar 2026' }))
    expect(actions.selectPeriod).toHaveBeenCalledWith('2026-03')
    expect(within(card).getByRole('button', { name: 'May 2026' })).toHaveAttribute('aria-current', 'date')
  })
})
