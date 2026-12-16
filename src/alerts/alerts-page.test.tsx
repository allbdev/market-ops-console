/**
 * Tests for AlertsPage: an optimistic save that succeeds, one that fails and rolls back with a
 * Retry toast, and the demo switch covering one save only.
 *
 * `fetch` is answered by the real server store (`test/alert-api-handlers.ts`), so a rule that
 * "saved" is really in the store, and one that failed is not.
 */
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { readAlertRules, resetAlertRules } from '#/server/alert-store'
import { alertRulesQueryOptions } from '#/state/alert-rules'
import { alertsFetch } from '#/test/alert-api-handlers'
import { dataset } from '#/test/dataset'
import { createTestQueryClient, WithQueryClient } from '#/test/query-client'
import { Toaster } from '#/ui/toaster'
import { AlertsPage } from './alerts-page'

beforeEach(() => {
  resetAlertRules()
  // Slow enough to see the optimistic "Saving" state before the answer.
  vi.stubGlobal('fetch', alertsFetch({ delayMs: 80 }))
})

afterEach(() => {
  vi.unstubAllGlobals()
})

function renderPage() {
  const client = createTestQueryClient()
  client.setQueryData(alertRulesQueryOptions.queryKey, readAlertRules())
  let nextId = 0
  render(
    <WithQueryClient client={client}>
      <AlertsPage dataset={dataset} locale="en-US" createRuleId={() => `rule-${++nextId}`} />
      <Toaster />
    </WithQueryClient>,
  )
  return userEvent.setup()
}

const ruleList = () => screen.getByRole('list', { name: 'Alert rules' })

async function createRule(user: ReturnType<typeof userEvent.setup>, name: string) {
  await user.type(screen.getByRole('textbox', { name: 'Name' }), name)
  await user.click(screen.getByRole('button', { name: 'Create rule' }))
}

describe('AlertsPage', () => {
  it('shows a new rule at once, marked as saving, then keeps it once saved', async () => {
    const user = renderPage()
    await createRule(user, 'Tight attainment')

    const item = await within(ruleList()).findByRole('heading', { name: 'Tight attainment' })
    expect(within(ruleList()).getByText('Saving')).toBeInTheDocument()
    expect(item).toBeInTheDocument()

    expect(await screen.findByText('Saved "Tight attainment".')).toBeInTheDocument()
    expect(within(ruleList()).queryByText('Saving')).not.toBeInTheDocument()
    expect(readAlertRules().map((rule) => rule.name)).toContain('Tight attainment')
  })

  it('rolls a failed save back, says so, and saves it on Retry', async () => {
    const user = renderPage()
    await user.click(screen.getByRole('switch', { name: 'Demo: make the next save fail' }))
    await createRule(user, 'Doomed rule')

    // Optimistic: in the list before the server answers.
    expect(await within(ruleList()).findByRole('heading', { name: 'Doomed rule' })).toBeInTheDocument()

    // Rolled back: gone from the list and never stored, with a toast offering a retry.
    expect(
      await screen.findByText(
        'Couldn\'t save "Doomed rule". It was removed from the list, nothing else changed.',
      ),
    ).toBeInTheDocument()
    expect(within(ruleList()).queryByRole('heading', { name: 'Doomed rule' })).not.toBeInTheDocument()
    expect(within(ruleList()).getAllByRole('listitem')).toHaveLength(2)
    expect(readAlertRules().map((rule) => rule.name)).not.toContain('Doomed rule')
    // The switch covered that one save.
    expect(screen.getByRole('switch', { name: 'Demo: make the next save fail' })).not.toBeChecked()

    await user.click(screen.getByRole('button', { name: 'Retry' }))
    expect(await screen.findByText('Saved "Doomed rule".')).toBeInTheDocument()
    await waitFor(() => expect(readAlertRules().map((rule) => rule.name)).toContain('Doomed rule'))
    expect(within(ruleList()).getByRole('heading', { name: 'Doomed rule' })).toBeInTheDocument()
  })

  it('stops a second rule with the same name before it is sent', async () => {
    const user = renderPage()
    await createRule(user, 'Shrinking markets')
    expect(
      await screen.findByRole('link', { name: 'A rule with this name already exists.' }),
    ).toBeInTheDocument()
    expect(within(ruleList()).getAllByRole('listitem')).toHaveLength(2)
  })
})
