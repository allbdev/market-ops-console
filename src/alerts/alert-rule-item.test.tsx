/** Tests for AlertRuleItem: what the rule watches, its live matches, and the saving state. */
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { SEED_ALERT_RULES } from '#/server/alert-store'
import { dataset } from '#/test/dataset'
import { AlertRuleItem } from './alert-rule-item'

const [ATTAINMENT_RULE] = SEED_ALERT_RULES

function renderItem(saving = false) {
  if (!ATTAINMENT_RULE) throw new Error('The store needs a seed rule for this test')
  render(
    <ul>
      <AlertRuleItem
        rule={ATTAINMENT_RULE}
        dataset={dataset}
        period="2026-05"
        locale="en-US"
        saving={saving}
      />
    </ul>,
  )
}

describe('AlertRuleItem', () => {
  it('shows the name, severity, summary and the markets it matches now', () => {
    renderItem()
    expect(screen.getByRole('heading', { level: 3, name: 'Attainment below 95%' })).toBeInTheDocument()
    expect(screen.getByText('Warning')).toBeInTheDocument()
    expect(screen.getByText('Forecast attainment below 95%, all markets')).toBeInTheDocument()
    expect(screen.getByText(/^Matches 3 now: Germany 92.2%/)).toBeInTheDocument()
    expect(screen.queryByText('Saving')).not.toBeInTheDocument()
  })

  it('marks a rule that is still being saved', () => {
    renderItem(true)
    expect(screen.getByText('Saving')).toBeInTheDocument()
    expect(screen.getByText(/Shown straight away \(optimistic\)\./)).toBeInTheDocument()
    expect(screen.getByRole('listitem')).toHaveAttribute('aria-busy', 'true')
  })
})
