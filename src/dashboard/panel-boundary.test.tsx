/** Tests for PanelBoundary: one crashed panel shows a named notice and recovers on retry. */
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { PanelBoundary } from './panel-boundary'

let shouldThrow = true

function RiskListStandIn() {
  if (shouldThrow) throw new Error('Risk list failed')
  return <p>Needs attention</p>
}

describe('PanelBoundary', () => {
  beforeEach(() => {
    shouldThrow = true
    vi.spyOn(console, 'error').mockImplementation(() => undefined)
  })
  afterEach(() => vi.restoreAllMocks())

  it('replaces only the crashed panel, and Reload renders it again', async () => {
    render(
      <>
        <PanelBoundary name="risk list">
          <RiskListStandIn />
        </PanelBoundary>
        <p>Revenue trend</p>
      </>,
    )
    expect(screen.getByRole('alert')).toHaveTextContent('The risk list stopped working.')
    expect(screen.getByText('Revenue trend')).toBeInTheDocument()

    shouldThrow = false
    await userEvent.click(screen.getByRole('button', { name: 'Reload the risk list' }))
    expect(screen.getByText('Needs attention')).toBeInTheDocument()
  })
})
