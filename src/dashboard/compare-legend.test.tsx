/** Tests for CompareLegend: a named list of compared markets with remove buttons. */
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { CompareLegend } from './compare-legend'

const GERMANY = { marketId: 'de', name: 'Germany' }
const FRANCE = { marketId: 'fr', name: 'France' }

describe('CompareLegend', () => {
  it('lists the compared markets and removes one on request', async () => {
    const user = userEvent.setup()
    const onRemove = vi.fn()
    render(<CompareLegend entries={[GERMANY, FRANCE]} onRemove={onRemove} />)

    expect(screen.getByRole('list', { name: 'Compared markets' })).toHaveTextContent('GermanyFrance')
    await user.click(screen.getByRole('button', { name: 'Remove France from the comparison' }))
    expect(onRemove).toHaveBeenCalledWith('fr')
  })

  it('keeps the last market, because an empty radar shows nothing', () => {
    render(<CompareLegend entries={[GERMANY]} onRemove={vi.fn()} />)
    expect(screen.getByRole('button', { name: 'Remove Germany from the comparison' })).toBeDisabled()
  })
})
