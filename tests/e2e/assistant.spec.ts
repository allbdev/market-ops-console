/**
 * The assistant end to end, against the production build and the real streaming endpoint:
 * ask, watch it stream, check the evidence, follow a citation into the dashboard, and stop.
 */
import { expect, test } from '@playwright/test'

test('a cited answer drills the dashboard into the cited market and period', async ({ page }) => {
  await page.goto('/')
  const assistant = page.getByRole('complementary', { name: 'Assistant' })

  await assistant.getByRole('button', { name: 'Why did Germany’s revenue dip in March 2026?' }).click()

  const answer = assistant.getByRole('article', { name: 'Assistant answer' })
  await expect(answer).toHaveAttribute('aria-busy', 'true')
  await expect(answer.getByText('High confidence')).toBeVisible({ timeout: 15_000 })
  await expect(answer).toHaveAttribute('aria-busy', 'false')
  await expect(assistant.getByRole('region', { name: 'Source data for this answer' })).toBeVisible()

  await answer.getByRole('button', { name: /Germany, Mar 2026 \(largest dip\)/ }).click()

  await expect(page).toHaveURL(/market=de/)
  await expect(page).toHaveURL(/period=2026-03/)
  await expect(page.getByRole('heading', { level: 1, name: 'Germany' })).toBeVisible()
  // The assistant's context follows the dashboard.
  await expect(assistant.getByText('Answering about').locator('..')).toContainText('Germany, Mar 2026')
})

test('Stop keeps the partial answer', async ({ page }) => {
  await page.goto('/')
  const assistant = page.getByRole('complementary', { name: 'Assistant' })

  await assistant.getByRole('button', { name: 'Give me a full summary of the portfolio' }).click()
  const answer = assistant.getByRole('article', { name: 'Assistant answer' })
  await expect(answer).toContainText('portfolio')

  await page.keyboard.press('Escape')
  await expect(answer.getByText('Stopped, partial answer')).toBeVisible()
  await expect(assistant.getByRole('button', { name: 'Ask again' })).toBeVisible()
})

test('a failed answer can be retried', async ({ page }) => {
  await page.goto('/')
  const assistant = page.getByRole('complementary', { name: 'Assistant' })

  await assistant.getByLabel('Ask about the data').fill('force error')
  await assistant.getByRole('button', { name: 'Ask' }).click()

  await expect(assistant.getByRole('alert')).toContainText('The assistant couldn’t answer')
  await expect(assistant.getByRole('button', { name: 'Try again' })).toBeVisible()
})

test('a question about the view on screen is answered from that view’s data', async ({ page }) => {
  await page.goto('/?market=de')
  const assistant = page.getByRole('complementary', { name: 'Assistant' })

  await assistant.getByLabel('Ask about the data').fill('How is this market doing?')
  await assistant.getByRole('button', { name: 'Ask' }).click()

  const answer = assistant.getByRole('article', { name: 'Assistant answer' })
  await expect(answer).toContainText('Germany, May 2026: Revenue was', { timeout: 15_000 })
  await expect(answer).toContainText('92.2% of forecast')
  await expect(answer.getByText('High confidence')).toBeVisible({ timeout: 15_000 })

  // The product furthest behind forecast is cited; following it drills into that product.
  await answer.getByRole('button', { name: /Nuvora in Germany, May 2026/ }).click()
  await expect(page).toHaveURL(/product=nuvora/)
  // The header now follows the new view, and the old answer still says what it was about.
  await expect(assistant.getByText('Answering about').locator('..')).toContainText(
    'Nuvora in Germany, May 2026',
  )
  await expect(assistant.getByText('Asked about Germany, May 2026')).toBeVisible()
})
