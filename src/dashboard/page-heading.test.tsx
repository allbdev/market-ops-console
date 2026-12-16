/** Tests for PageHeading and describeScope: the h1 and context line at each drill level. */
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { Period } from '#/contract/period'
import type { Scope } from '#/domain/scope'
import { dataset } from '#/test/dataset'
import { describeScope, PageHeading } from './page-heading'

function renderHeading(scope: Scope, period: Period = '2026-05') {
  render(<PageHeading dataset={dataset} scope={scope} period={period} locale="en-US" />)
}

describe('PageHeading', () => {
  it('titles the portfolio and says the latest month is shown', () => {
    renderHeading({ level: 'portfolio' })
    expect(screen.getByRole('heading', { level: 1, name: 'Portfolio health' })).toBeInTheDocument()
    expect(screen.getByText(/Showing May 2026, the latest month\./)).toBeInTheDocument()
    expect(screen.getByText(/^Source data, refreshed/)).toBeInTheDocument()
  })

  it('titles a market by name and doesn’t call an earlier month the latest', () => {
    renderHeading({ level: 'market', marketId: 'de' }, '2026-03')
    expect(screen.getByRole('heading', { level: 1, name: 'Germany' })).toBeInTheDocument()
    expect(screen.getByText(/Showing March 2026\./)).toBeInTheDocument()
  })

  it('announces the new view to screen readers after a drill', () => {
    const { rerender } = render(
      <PageHeading dataset={dataset} scope={{ level: 'portfolio' }} period="2026-05" locale="en-US" />,
    )
    expect(screen.getByRole('status')).toBeEmptyDOMElement()
    rerender(
      <PageHeading
        dataset={dataset}
        scope={{ level: 'market', marketId: 'de' }}
        period="2026-05"
        locale="en-US"
      />,
    )
    expect(screen.getByRole('status')).toHaveTextContent('Showing Germany, May 2026')
  })
})

describe('describeScope', () => {
  it('describes each level', () => {
    expect(describeScope(dataset, { level: 'portfolio' })).toBe('13 markets, 5 products, 4 regions.')
    expect(describeScope(dataset, { level: 'market', marketId: 'de' })).toBe(
      'A market in Europe, 5 products.',
    )
    expect(describeScope(dataset, { level: 'product', marketId: 'de', productId: 'veltrix' })).toBe(
      'A product, as sold in Germany.',
    )
  })
})
