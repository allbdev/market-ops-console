/**
 * Dashboard journeys on the production build: drilling in from the map, by mouse and by
 * keyboard, all the way down to a product, with the URL and the back button in step.
 */
import { expect, test } from '@playwright/test'

test('clicking Germany on the map drills in, and Back returns to the portfolio', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('link', { name: /^Germany, forecast attainment/ }).click()

  await expect(page).toHaveURL(/[?&]market=de\b/)
  await expect(page.getByRole('heading', { level: 1, name: 'Germany' })).toBeVisible()

  await page.goBack()
  await expect(page).not.toHaveURL(/market=/)
  await expect(page.getByRole('heading', { level: 1, name: 'Portfolio health' })).toBeVisible()
})

test('the drill path goes from region to market to product and back up the breadcrumb', async ({ page }) => {
  await page.goto('/')
  const breakdown = page.getByRole('region', { name: 'Regions' })
  await breakdown.getByRole('link', { name: 'Europe' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Europe' })).toBeVisible()

  await page.getByRole('region', { name: 'Markets in Europe' }).getByRole('link', { name: 'Germany' }).click()
  await page
    .getByRole('region', { name: 'Products in Germany' })
    .getByRole('link', { name: 'Veltrix' })
    .click()

  await expect(page).toHaveURL(/market=de/)
  await expect(page).toHaveURL(/product=veltrix/)
  await expect(page.getByRole('navigation', { name: 'Drill path' })).toHaveText(
    'Portfolio›Europe›Germany›Veltrix',
  )

  await page.getByRole('navigation', { name: 'Drill path' }).getByRole('link', { name: 'Europe' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Europe' })).toBeVisible()
})

test('a market on the map can be reached and opened with the keyboard alone', async ({ page }) => {
  await page.goto('/')
  const china = page.getByRole('link', { name: /^China, forecast attainment/ })
  await china.focus()
  await expect(china).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('heading', { level: 1, name: 'China' })).toBeVisible()
})

test('picking a month in the chart’s table moves the whole dashboard to it', async ({ page }) => {
  await page.goto('/?market=de')
  const trend = page.getByRole('region', { name: /Germany revenue/ })
  await trend.getByRole('button', { name: 'View as table' }).click()
  await trend.getByRole('button', { name: 'Mar 2026' }).click()

  await expect(page).toHaveURL(/period=2026-03/)
  await expect(page.getByLabel('Key figures')).toContainText('Revenue, Mar 2026')
})
