/**
 * Keyboard-only journeys on the production build: everything a mouse user can do here can be
 * done with Tab, arrows, Enter and Space, and focus lands somewhere sensible afterwards.
 *
 * The alert form tests answer `/api/alerts` in the browser instead of letting saves reach the
 * server: the server keeps one shared list of rules, and alerts.spec.ts already covers real
 * saves. What is tested here is the keyboard, not the API.
 */
import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'

/** Presses Tab until `name` has focus, failing after `limit` presses. */
async function tabTo(page: Page, name: string | RegExp, limit = 80) {
  for (let presses = 0; presses < limit; presses++) {
    await page.keyboard.press('Tab')
    const focusedName = await page.evaluate(() => {
      const element = document.activeElement
      if (!element) return ''
      const labelled = element.getAttribute('aria-label')
      // Inputs, buttons (Radix radios and checkboxes are buttons) and selects can have <label>s.
      const labels = 'labels' in element ? (element.labels as NodeListOf<HTMLLabelElement> | null) : null
      const label = labels?.[0]?.textContent ?? null
      return (labelled ?? label ?? element.textContent).trim()
    })
    if (typeof name === 'string' ? focusedName === name : name.test(focusedName)) return
  }
  throw new Error(`Tab never reached ${String(name)}`)
}

test('the skip link is the first stop and jumps past the top bar', async ({ page }) => {
  await page.goto('/')
  await page.keyboard.press('Tab')
  const skip = page.getByRole('link', { name: 'Skip to main content' })
  await expect(skip).toBeFocused()
  await expect(skip).toBeVisible()

  await page.keyboard.press('Enter')
  await expect(page.locator('main#dashboard')).toBeFocused()
  // The next stop is inside the dashboard, not back in the top bar.
  await page.keyboard.press('Tab')
  const insideMain = await page.evaluate(() => document.activeElement?.closest('main')?.id)
  expect(insideMain).toBe('dashboard')
})

test('the heat map moves by arrow keys and opens a month with Enter', async ({ page }) => {
  await page.goto('/?mode=analyst')
  await tabTo(page, /^United States, May 2026/)
  await page.keyboard.press('ArrowDown')
  await expect(page.locator(':focus')).toHaveAccessibleName(/^Canada, May 2026/)
  await page.keyboard.press('ArrowLeft')
  await expect(page.locator(':focus')).toHaveAccessibleName(/^Canada, April 2026/)

  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/market=ca/)
  await expect(page).toHaveURL(/period=2026-04/)
  await expect(page.getByRole('heading', { level: 1, name: 'Canada' })).toBeVisible()
})

test('the markets table sorts from the keyboard', async ({ page }) => {
  await page.goto('/?mode=analyst')
  // The breakdown table has a Revenue column too; only the markets table's headers sort.
  const revenueHeader = page.locator('th[aria-sort]').filter({ hasText: 'Revenue' })
  await tabTo(page, 'Revenue')
  await page.keyboard.press('Enter')
  await expect(revenueHeader).toHaveAttribute('aria-sort', /ascending|descending/)
})

test('an alert rule can be written and saved with the keyboard alone', async ({ page }) => {
  // A stand-in for the rules API inside this page: PUT keeps the list, GET returns it, so the
  // refetch after the save sees the new rule without touching the shared server list.
  let savedRules: string | null = null
  await page.route('**/api/alerts', async (route) => {
    const request = route.request()
    if (request.method() === 'PUT') {
      savedRules = request.postData() ?? '[]'
      return route.fulfill({ status: 200, contentType: 'application/json', body: savedRules })
    }
    if (savedRules === null) return route.continue()
    return route.fulfill({ status: 200, contentType: 'application/json', body: savedRules })
  })
  await page.goto('/alerts')

  await tabTo(page, 'Name')
  await page.keyboard.type('Keyboard watch')
  await tabTo(page, 'All markets')
  // Arrow keys move between the scope options; Space picks the focused one.
  // Radix moves focus a moment after the key press, so each step waits for it, as a person would.
  const pickMarkets = page.getByRole('radio', { name: 'Pick markets' })
  await page.keyboard.press('ArrowRight')
  await expect(page.getByRole('radio', { name: 'One region' })).toBeFocused()
  await page.keyboard.press('ArrowRight')
  await expect(pickMarkets).toBeFocused()
  await page.keyboard.press('Space')
  await expect(pickMarkets).toBeChecked()
  await tabTo(page, 'Germany')
  await page.keyboard.press('Space')
  await expect(page.getByRole('checkbox', { name: 'Germany' })).toBeChecked()
  // Scoped to the form's preview: alerts.spec.ts may have saved a rule with the same summary.
  await expect(
    page.locator('form').getByText('Forecast attainment below 95%, Germany', { exact: true }),
  ).toBeVisible()

  await tabTo(page, 'Create rule')
  await page.keyboard.press('Enter')
  await expect(
    page.getByRole('list', { name: 'Alert rules' }).getByRole('heading', { name: 'Keyboard watch' }),
  ).toBeVisible()
})

test('an empty submit moves focus to the error summary, whose links reach the fields', async ({ page }) => {
  await page.goto('/alerts')
  await tabTo(page, 'Create rule')
  await page.keyboard.press('Enter')

  const summary = page.getByRole('alert').filter({ hasText: 'to save the rule' })
  await expect(summary).toBeVisible()
  await page.keyboard.press('Tab')
  await expect(summary.getByRole('link', { name: 'Give the rule a name' })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('textbox', { name: 'Name' })).toBeFocused()
})

test('the Retry on a failed save can be reached with the keyboard', async ({ page }) => {
  await page.route('**/api/alerts*', async (route) => {
    if (route.request().method() !== 'PUT') return route.continue()
    await route.fulfill({ status: 503, body: 'unavailable' })
  })
  await page.goto('/alerts')
  await tabTo(page, 'Name')
  await page.keyboard.type('Retry by keyboard')
  await tabTo(page, 'Create rule')
  await page.keyboard.press('Enter')

  await expect(page.getByText('Couldn\'t save "Retry by keyboard".', { exact: false })).toBeVisible()
  await tabTo(page, 'Retry', 40)
  await expect(page.getByRole('button', { name: 'Retry' })).toBeFocused()
})
