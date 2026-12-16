/**
 * Alert rule journeys on the production build: create a rule and find it saved after a reload,
 * and watch a failed save roll back and go through on Retry.
 *
 * The server keeps one list of rules in memory, and a save replaces the whole list. So the tests
 * in this file run one after another (in parallel, one test's clean-up wiped the rule the other
 * had just saved), each puts the list back as it found it, and the new rules only watch Germany,
 * which the seeded rules already flag, so other files' marker counts don't move.
 */
import { expect, test } from '@playwright/test'
import type { APIRequestContext } from '@playwright/test'

test.describe.configure({ mode: 'serial' })

async function keepRulesAsTheyAre(request: APIRequestContext) {
  const response = await request.get('/api/alerts')
  const rules: unknown = await response.json()
  return async () => {
    await request.put('/api/alerts', { data: rules })
  }
}

test('a rule created from the dashboard is saved and the way back keeps the view', async ({
  page,
  request,
}) => {
  const restoreRules = await keepRulesAsTheyAre(request)
  try {
    await page.goto('/?period=2026-03')
    await page.getByRole('link', { name: /^Alerts \d+ markets? flagged$/ }).click()
    await expect(page).toHaveURL(/\/alerts\?period=2026-03/)
    await expect(page.getByRole('heading', { level: 1, name: 'Alert rules' })).toBeVisible()

    await page.getByRole('textbox', { name: 'Name' }).fill('Germany attainment watch')
    await page.getByRole('radio', { name: 'Pick markets' }).click()
    await page.getByRole('checkbox', { name: 'Germany' }).click()
    await page.getByRole('radio', { name: 'Critical' }).click()
    await expect(page.getByText('Forecast attainment below 95%, Germany', { exact: true })).toBeVisible()
    await page.getByRole('button', { name: 'Create rule' }).click()

    const rules = page.getByRole('list', { name: 'Alert rules' })
    await expect(rules.getByRole('heading', { name: 'Germany attainment watch' })).toBeVisible()
    await expect(page.getByText('Saved "Germany attainment watch".')).toBeVisible()

    await page.reload()
    await expect(rules.getByRole('heading', { name: 'Germany attainment watch' })).toBeVisible()

    await page.getByRole('link', { name: 'Back to dashboard' }).click()
    await expect(page).toHaveURL(/\/\?period=2026-03$/)
    await expect(page.getByRole('combobox', { name: 'Period' })).toHaveValue('2026-03')
  } finally {
    await restoreRules()
  }
})

test('a failed save rolls back, and Retry saves the rule', async ({ page, request }) => {
  const restoreRules = await keepRulesAsTheyAre(request)
  try {
    await page.goto('/alerts')
    await page.getByRole('switch', { name: 'Demo: make the next save fail' }).click()
    await page.getByRole('textbox', { name: 'Name' }).fill('Germany retry check')
    await page.getByRole('radio', { name: 'Pick markets' }).click()
    await page.getByRole('checkbox', { name: 'Germany' }).click()
    await page.getByRole('button', { name: 'Create rule' }).click()

    const rules = page.getByRole('list', { name: 'Alert rules' })
    // Optimistic first: the rule is listed while the request is in flight.
    await expect(rules.getByRole('heading', { name: 'Germany retry check' })).toBeVisible()
    await expect(
      page.getByText(
        'Couldn\'t save "Germany retry check". It was removed from the list, nothing else changed.',
      ),
    ).toBeVisible()
    await expect(rules.getByRole('heading', { name: 'Germany retry check' })).toHaveCount(0)

    await page.getByRole('button', { name: 'Retry' }).click()
    await expect(page.getByText('Saved "Germany retry check".')).toBeVisible()
    await page.reload()
    await expect(rules.getByRole('heading', { name: 'Germany retry check' })).toBeVisible()
  } finally {
    await restoreRules()
  }
})
