/** Tests for HeatmapCell: colour, label, current marker and activation. */
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { HeatmapCell } from './heatmap-cell'

function renderCell(overrides: Partial<Parameters<typeof HeatmapCell>[0]> = {}) {
  const props = {
    growthPct: -31.05,
    text: '-31%',
    label: 'Germany, March 2026: -31% versus a year earlier',
    tabIndex: 0 as const,
    isCurrent: false,
    onActivate: vi.fn(),
    onKeyDown: vi.fn(),
    onFocus: vi.fn(),
    ...overrides,
  }
  render(
    <table>
      <tbody>
        <tr>{<HeatmapCell {...props} />}</tr>
      </tbody>
    </table>,
  )
  return props
}

describe('HeatmapCell', () => {
  it('colours the cell by its growth band and prints the short number', () => {
    renderCell()
    const button = screen.getByRole('button', { name: /^Germany, March 2026/ })
    expect(button).toHaveTextContent('-31%')
    expect(screen.getByRole('cell')).toHaveClass('bg-diverging-1', 'text-white')
  })

  it('marks the market and month in view', () => {
    renderCell({ isCurrent: true })
    expect(screen.getByRole('button')).toHaveAttribute('aria-current', 'true')
  })

  it('activates on click and passes key presses to the grid', async () => {
    const user = userEvent.setup()
    const props = renderCell()
    await user.click(screen.getByRole('button'))
    expect(props.onActivate).toHaveBeenCalledOnce()
    await user.keyboard('{ArrowRight}')
    expect(props.onKeyDown).toHaveBeenCalled()
  })

  it('is grey without a prior-year figure', () => {
    renderCell({ growthPct: null, text: 'n/a', label: 'Germany, June 2024: n/a, no figure a year earlier' })
    expect(screen.getByRole('cell')).toHaveClass('bg-surface-subtle')
  })
})
