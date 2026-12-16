/** Tests for BrandMark: it links to the portfolio. */
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { drillActionSpies } from '#/test/drill-actions'
import { BrandMark } from './brand-mark'

describe('BrandMark', () => {
  it('links back to the portfolio', async () => {
    const user = userEvent.setup()
    const actions = drillActionSpies()
    render(<BrandMark actions={actions} />)
    const link = screen.getByRole('link', { name: 'Market Ops' })
    expect(link).toHaveAttribute('href', '/')
    await user.click(link)
    expect(actions.drillTo).toHaveBeenCalledWith({ level: 'portfolio' })
  })
})
