/** Tests for CompareTable: one row per market with its real values. */
import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { radarProfile, radarScales } from '#/domain/compare'
import { dataset } from '#/test/dataset'
import { CompareTable } from './compare-table'

describe('CompareTable', () => {
  it('names the table and shows Germany’s March 2026 values', () => {
    const scales = radarScales(dataset)
    const profiles = ['de', 'fr'].map((id) => radarProfile(dataset, id, '2026-03', scales))
    render(
      <CompareTable profiles={profiles} period="2026-03" locale="en-US" currency={dataset.meta.currency} />,
    )

    expect(screen.getByRole('table', { name: 'Compared markets, March 2026' })).toBeInTheDocument()
    const germany = screen.getByRole('rowheader', { name: 'Germany' }).closest('tr')
    expect(germany).not.toBeNull()
    const cells = within(germany as HTMLElement).getAllByRole('cell')
    expect(cells[0]).toHaveTextContent('$1.2M')
    expect(cells[1]).toHaveTextContent('-31.0%')
    expect(cells[2]).toHaveTextContent('92.2%')
    expect(cells[3]).toHaveTextContent('8.9%')
  })
})
