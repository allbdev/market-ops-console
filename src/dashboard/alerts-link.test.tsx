/** Tests for AlertsLink: points at /alerts, keeps the view, and says how many markets are flagged. */
import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderWithRouter } from '#/test/render-with-router'
import { AlertsLink } from './alerts-link'

describe('AlertsLink', () => {
  it('links to the alert rules, keeping the current view in the URL', async () => {
    await renderWithRouter(<AlertsLink flaggedMarketCount={4} />, { path: '/?period=2026-03' })
    const link = screen.getByRole('link', { name: 'Alerts 4 markets flagged' })
    expect(link).toHaveAttribute('href', '/alerts?period=2026-03')
  })

  it('uses the singular for one market', async () => {
    await renderWithRouter(<AlertsLink flaggedMarketCount={1} />)
    expect(screen.getByRole('link', { name: 'Alerts 1 market flagged' })).toBeInTheDocument()
  })
})
