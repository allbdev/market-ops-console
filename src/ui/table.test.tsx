/** Tests for the Table parts: caption, column and row headers, numeric cells. */
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableRowHead,
} from './table'

function renderTable(visibleCaption = false) {
  render(
    <Table>
      <TableCaption visible={visibleCaption}>Markets in Europe</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Market</TableHead>
          <TableHead align="end">Revenue</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableRowHead>Germany</TableRowHead>
          <TableCell numeric>$1,676,586</TableCell>
        </TableRow>
      </TableBody>
    </Table>,
  )
}

describe('Table', () => {
  it('is named by its caption and has column and row headers', () => {
    renderTable()
    expect(screen.getByRole('table', { name: 'Markets in Europe' })).toBeInTheDocument()
    expect(screen.getByRole('columnheader', { name: 'Revenue' })).toHaveAttribute('scope', 'col')
    expect(screen.getByRole('rowheader', { name: 'Germany' })).toHaveAttribute('scope', 'row')
    expect(screen.getByRole('cell', { name: '$1,676,586' })).toHaveClass('text-right', 'tabular')
  })

  it('hides the caption visually unless asked to show it', () => {
    renderTable()
    expect(screen.getByText('Markets in Europe')).toHaveClass('sr-only')
  })

  it('shows the caption when visible', () => {
    renderTable(true)
    expect(screen.getByText('Markets in Europe')).not.toHaveClass('sr-only')
  })
})
