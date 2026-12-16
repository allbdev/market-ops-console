/** Tests for DrillLink: a real href, a plain click drills in place, a modified click doesn't. */
import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { drillActionSpies } from '#/test/drill-actions'
import { DrillLink } from './drill-link'

const GERMANY = { level: 'market', marketId: 'de' } as const

describe('DrillLink', () => {
  it('links to the scope’s URL and drills in on a plain click', async () => {
    const user = userEvent.setup()
    const actions = drillActionSpies()
    render(
      <DrillLink scope={GERMANY} actions={actions}>
        Germany
      </DrillLink>,
    )
    const link = screen.getByRole('link', { name: 'Germany' })
    expect(link).toHaveAttribute('href', '/?market=de')
    await user.click(link)
    expect(actions.drillTo).toHaveBeenCalledWith(GERMANY)
  })

  it('leaves a modified click (new tab) to the browser', () => {
    const actions = drillActionSpies()
    render(
      <DrillLink scope={GERMANY} actions={actions}>
        Germany
      </DrillLink>,
    )
    fireEvent.click(screen.getByRole('link'), { metaKey: true })
    expect(actions.drillTo).not.toHaveBeenCalled()
  })

  it('uses the aria-label as its name when given', () => {
    render(
      <DrillLink scope={GERMANY} actions={drillActionSpies()} aria-label="Germany, off track. Drill in.">
        DE
      </DrillLink>,
    )
    expect(screen.getByRole('link', { name: 'Germany, off track. Drill in.' })).toBeInTheDocument()
  })
})
