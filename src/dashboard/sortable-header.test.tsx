/** Tests for SortableHeader: aria-sort reflects the direction, and the button sorts. */
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { SortableHeader } from './sortable-header'
import type { SortDirection } from './sortable-header'

function renderHeader(direction: SortDirection, onSort = vi.fn()) {
  render(
    <table>
      <thead>
        <tr>
          <SortableHeader label="Revenue" direction={direction} onSort={onSort} align="end" />
        </tr>
      </thead>
    </table>,
  )
  return onSort
}

describe('SortableHeader', () => {
  it.each<SortDirection>(['ascending', 'descending', 'none'])('announces %s order', (direction) => {
    renderHeader(direction)
    expect(screen.getByRole('columnheader', { name: 'Revenue' })).toHaveAttribute('aria-sort', direction)
  })

  it('sorts when its button is pressed', async () => {
    const user = userEvent.setup()
    const onSort = renderHeader('none')
    await user.click(screen.getByRole('button', { name: 'Revenue' }))
    expect(onSort).toHaveBeenCalledOnce()
  })
})
