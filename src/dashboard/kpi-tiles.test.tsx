/** Tests for KpiTiles: the four headline numbers at each drill level. */
import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { Period } from '#/contract/period'
import type { Scope } from '#/domain/scope'
import { dataset } from '#/test/dataset'
import { drillActionSpies } from '#/test/drill-actions'
import { KpiTiles } from './kpi-tiles'

function renderTiles(scope: Scope, period: Period = '2026-05') {
  render(
    <KpiTiles dataset={dataset} scope={scope} period={period} locale="en-US" actions={drillActionSpies()} />,
  )
  return screen.getByLabelText('Key figures')
}

describe('KpiTiles', () => {
  it('shows the portfolio’s headline numbers', () => {
    const tiles = renderTiles({ level: 'portfolio' })
    expect(tiles).toHaveTextContent('$22.9M')
    expect(tiles).toHaveTextContent('+7.3% vs May 2025')
    expect(tiles).toHaveTextContent('100.4%')
    expect(tiles).toHaveTextContent('6 of 13')
    expect(within(tiles).getByRole('link', { name: 'China' })).toHaveAttribute('href', '/?market=cn')
  })

  it('shows a market’s status and its strongest product', () => {
    const tiles = renderTiles({ level: 'market', marketId: 'de' }, '2026-03')
    expect(tiles).toHaveTextContent('Germany status')
    expect(tiles).toHaveTextContent('Off track')
    expect(tiles).toHaveTextContent('Strongest product')
  })

  it('dates the status and the anomaly when looking at an earlier month', () => {
    const tiles = renderTiles({ level: 'market', marketId: 'de' }, '2026-04')
    expect(tiles).toHaveTextContent('Germany status, as of May 2026')
    expect(tiles).toHaveTextContent('Mar 2026: Revenue fell 27% versus the prior month.')
  })

  it('shows the month-on-month change for a product', () => {
    expect(renderTiles({ level: 'product', marketId: 'de', productId: 'veltrix' })).toHaveTextContent(
      'Change vs previous month',
    )
  })

  it('has four tiles', () => {
    expect(within(renderTiles({ level: 'portfolio' })).getAllByRole('term')).toHaveLength(4)
  })
})
