/** Component tests for ChartFrame: the table toggle, the loading state and a crashing chart. */
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ChartFrame } from './chart-frame'

function BrokenChart(): never {
  throw new Error('chart failed')
}

afterEach(() => {
  vi.restoreAllMocks()
})

describe('ChartFrame', () => {
  it('names its section after the title and switches between chart and table', async () => {
    const user = userEvent.setup()
    render(
      <ChartFrame title="Revenue" table={<table aria-label="Revenue data" />}>
        <svg aria-label="Revenue chart" />
      </ChartFrame>,
    )

    expect(screen.getByRole('region', { name: 'Revenue' })).toBeInTheDocument()
    expect(screen.getByLabelText('Revenue chart')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'View as table' }))
    expect(screen.getByRole('table', { name: 'Revenue data' })).toBeInTheDocument()
    expect(screen.queryByLabelText('Revenue chart')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'View as chart' }))
    expect(screen.getByLabelText('Revenue chart')).toBeInTheDocument()
  })

  it('shows a skeleton while loading', () => {
    render(
      <ChartFrame title="Revenue" table={null} loading>
        <svg aria-label="Revenue chart" />
      </ChartFrame>,
    )
    expect(screen.getByRole('status')).toHaveTextContent('Loading Revenue')
    expect(screen.getByRole('region', { name: 'Revenue' })).toHaveAttribute('aria-busy', 'true')
  })

  it('offers the table when the chart crashes', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined)
    const user = userEvent.setup()
    render(
      <ChartFrame title="Revenue" table={<table aria-label="Revenue data" />}>
        <BrokenChart />
      </ChartFrame>,
    )

    expect(screen.getByRole('alert')).toHaveTextContent('This chart couldn’t be drawn.')
    await user.click(screen.getByRole('button', { name: 'Show the table' }))
    expect(screen.getByRole('table', { name: 'Revenue data' })).toBeInTheDocument()
  })
})
