/** Tests for RadarCompare: title, add and remove, the table view and the fixed scales. */
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { dataset } from '#/test/dataset'
import { RadarCompare } from './radar-compare'

function renderRadar(comparedIds: Array<string>, onCompareChange = vi.fn()) {
  render(
    <RadarCompare
      dataset={dataset}
      period="2026-03"
      comparedIds={comparedIds}
      locale="en-US"
      onCompareChange={onCompareChange}
    />,
  )
  return onCompareChange
}

describe('RadarCompare', () => {
  it('is a card named after the month and lists the compared markets', () => {
    renderRadar(['de', 'gb'])
    expect(screen.getByRole('region', { name: 'Compare markets, Mar 2026' })).toBeInTheDocument()
    expect(screen.getByRole('list', { name: 'Compared markets' })).toHaveTextContent('GermanyUnited Kingdom')
  })

  it('adds a market after the ones already compared', async () => {
    const user = userEvent.setup()
    const onCompareChange = renderRadar(['de', 'gb'])
    const select = screen.getByRole('combobox', { name: /Add market/ })
    expect(screen.queryByRole('option', { name: 'Germany' })).not.toBeInTheDocument()
    await user.selectOptions(select, 'fr')
    expect(onCompareChange).toHaveBeenCalledWith(['de', 'gb', 'fr'])
  })

  it('removes a market', async () => {
    const user = userEvent.setup()
    const onCompareChange = renderRadar(['de', 'gb', 'fr'])
    await user.click(screen.getByRole('button', { name: 'Remove United Kingdom from the comparison' }))
    expect(onCompareChange).toHaveBeenCalledWith(['de', 'fr'])
  })

  it('stops adding at four markets', () => {
    renderRadar(['de', 'gb', 'fr', 'it'])
    expect(screen.getByRole('combobox', { name: /Add market/ })).toBeDisabled()
  })

  it('shows the numbers as a table on request', async () => {
    const user = userEvent.setup()
    renderRadar(['de'])
    await user.click(screen.getByRole('button', { name: 'View as table' }))
    expect(screen.getByRole('table', { name: 'Compared markets, March 2026' })).toBeInTheDocument()
  })

  it('prints the fixed scales, so the edge of the radar has a meaning', () => {
    renderRadar(['de'])
    const footnote = screen.getByText(/^Scales are fixed across all months/).textContent
    expect(footnote).toMatch(/growth -31\.0% to .*share 0\.0% to .*\(latest figure, no history\)\.$/)
  })
})
