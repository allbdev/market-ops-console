/**
 * The month replay on the production build: it plays the last year forward without touching
 * the rest of the view, Pause keeps the month on screen, and picking a month takes over.
 *
 * Playwright's clock drives the replay's timer, so the tests don't wait 18 real seconds.
 */
import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'

const STEP_MS = 1500

const periodSelect = (page: Page) => page.getByRole('combobox', { name: 'Period' })

/**
 * Starts a replay. The button is server-rendered, so a click before hydration does nothing:
 * click again until it turns into Pause.
 */
async function startReplay(page: Page) {
  await expect(async () => {
    await page.getByRole('button', { name: 'Replay months' }).click({ timeout: 1000 })
    await expect(page.getByRole('button', { name: 'Pause replay' })).toBeVisible({ timeout: 1000 })
  }).toPass({ timeout: 10_000 })
}

test.beforeEach(async ({ page }) => {
  await page.clock.install()
})

test('replay plays the last year up to the latest month and keeps the rest of the view', async ({ page }) => {
  await page.goto('/?market=de&mode=analyst')
  await startReplay(page)

  await expect(periodSelect(page)).toHaveValue('2025-06')
  await expect(page.getByRole('button', { name: 'Pause replay' })).toBeVisible()
  await expect(page.getByText('Replaying month by month from June 2025.')).toBeAttached()

  for (let step = 0; step < 11; step += 1) await page.clock.runFor(STEP_MS)

  await expect(periodSelect(page)).toHaveValue('2026-05')
  await expect(page.getByRole('button', { name: 'Replay months' })).toBeVisible()
  await expect(page.getByText('Replay finished at May 2026.')).toBeAttached()
  await expect(page).toHaveURL(/market=de/)
  await expect(page).toHaveURL(/mode=analyst/)
  await expect(page.getByRole('heading', { level: 1, name: 'Germany' })).toBeVisible()
})

test('pause keeps the month on screen, in the URL', async ({ page }) => {
  await page.goto('/?market=de')
  await startReplay(page)
  await page.clock.runFor(STEP_MS)
  await page.clock.runFor(STEP_MS)
  await expect(periodSelect(page)).toHaveValue('2025-08')

  await page.getByRole('button', { name: 'Pause replay' }).click()
  await page.clock.runFor(STEP_MS * 3)
  await expect(periodSelect(page)).toHaveValue('2025-08')
  await expect(page).toHaveURL(/period=2025-08/)
  await expect(page.getByText('Replay paused at August 2025.')).toBeAttached()
})

test('picking a month during a replay stops it there', async ({ page }) => {
  await page.goto('/')
  await startReplay(page)
  await page.clock.runFor(STEP_MS)

  await periodSelect(page).selectOption('2026-01')
  await expect(page.getByRole('button', { name: 'Replay months' })).toBeVisible()
  await page.clock.runFor(STEP_MS * 3)
  await expect(periodSelect(page)).toHaveValue('2026-01')
})
