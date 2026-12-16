/** Tests for AlertRuleList: every rule listed, the saving one marked, and the empty state. */
import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { SEED_ALERT_RULES } from '#/server/alert-store'
import { dataset } from '#/test/dataset'
import { AlertRuleList } from './alert-rule-list'

describe('AlertRuleList', () => {
  it('lists every rule inside the "Active rules" card', () => {
    render(<AlertRuleList rules={SEED_ALERT_RULES} dataset={dataset} locale="en-US" />)
    const card = screen.getByRole('region', { name: 'Active rules' })
    expect(within(card).getAllByRole('listitem')).toHaveLength(SEED_ALERT_RULES.length)
  })

  it('marks only the rules being saved', () => {
    render(
      <AlertRuleList
        rules={SEED_ALERT_RULES}
        dataset={dataset}
        locale="en-US"
        savingRuleIds={new Set(['seed-shrinking'])}
      />,
    )
    expect(screen.getAllByText('Saving')).toHaveLength(1)
  })

  it('explains what to do when there are no rules', () => {
    render(<AlertRuleList rules={[]} dataset={dataset} locale="en-US" />)
    expect(screen.getByText('No rules yet. Create one with the form.')).toBeInTheDocument()
  })
})
