/** Tests for RulePreview: the rule in words with its matches, and the incomplete state. */
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { dataset } from '#/test/dataset'
import { RulePreview } from './rule-preview'

describe('RulePreview', () => {
  it('describes the rule and lists what it would match', () => {
    render(
      <RulePreview
        dataset={dataset}
        rule={{
          metric: 'growth',
          operator: 'below',
          threshold: 0,
          scope: { kind: 'region', regionId: 'eu' },
        }}
        period="2026-05"
        locale="en-US"
      />,
    )
    expect(screen.getByText('Preview, May 2026')).toBeInTheDocument()
    expect(screen.getByText('Growth vs prior year below 0%, Europe')).toBeInTheDocument()
    expect(screen.getByText(/^Matches 2 now: Germany/)).toBeInTheDocument()
  })

  it('asks for the missing parts while the rule is incomplete', () => {
    render(<RulePreview dataset={dataset} rule={null} period="2026-05" locale="en-US" />)
    expect(screen.getByText(/Finish the threshold and scope/)).toBeInTheDocument()
  })
})
