/** Tests for BreakdownTable: the children at each level, drill links, and nothing for a product. */
import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { Scope } from '#/domain/scope'
import { dataset } from '#/test/dataset'
import { drillActionSpies } from '#/test/drill-actions'
import { BreakdownTable } from './breakdown-table'

function renderTable(scope: Scope) {
  return render(
    <BreakdownTable
      dataset={dataset}
      scope={scope}
      period="2026-05"
      locale="en-US"
      actions={drillActionSpies()}
    />,
  )
}

describe('BreakdownTable', () => {
  it('lists a market’s products, each one drilling in', () => {
    renderTable({ level: 'market', marketId: 'de' })
    const card = screen.getByRole('region', { name: 'Products in Germany' })
    expect(within(card).getByRole('link', { name: 'Veltrix' })).toHaveAttribute(
      'href',
      '/?market=de&product=veltrix',
    )
  })

  it('lists the regions at the portfolio, without a status column', () => {
    renderTable({ level: 'portfolio' })
    const table = screen.getByRole('table', { name: /^Regions, revenue and performance/ })
    expect(within(table).getAllByRole('rowheader')).toHaveLength(dataset.regions.length)
    expect(within(table).queryByRole('columnheader', { name: 'Status' })).not.toBeInTheDocument()
  })

  it('shows each market’s status in a region', () => {
    renderTable({ level: 'region', regionId: 'eu' })
    const table = screen.getByRole('table', { name: /^Markets in Europe/ })
    expect(within(table).getByRole('columnheader', { name: 'Status' })).toBeInTheDocument()
    expect(within(table).getAllByText('Off track').length).toBeGreaterThan(0)
  })

  it('renders nothing for a product, which has nothing below it', () => {
    const { container } = renderTable({ level: 'product', marketId: 'de', productId: 'veltrix' })
    expect(container).toBeEmptyDOMElement()
  })
})
