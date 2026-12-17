/**
 * Analyst view journeys on the production build: switching mode, comparing markets on the
 * radar (kept in the URL), jumping to a market and month from the heat map, and sorting the
 * markets table, which narrows to the region in view.
 */
import { expect, test } from '@playwright/test'

test('the analyst view adds the radar, heat map and markets table, and the mode is in the URL', async ({
  page,
}) => {
  await page.goto('/')
  await expect(page.getByRole('region', { name: /^Compare markets/ })).toHaveCount(0)

  await page.getByRole('radio', { name: 'Analyst' }).click()

  await expect(page).toHaveURL(/mode=analyst/)
  await expect(page.getByRole('region', { name: /^Compare markets/ })).toBeVisible()
  await expect(page.getByRole('region', { name: 'Year-on-year growth by market and month' })).toBeVisible()
  await expect(page.getByRole('region', { name: /^All markets/ })).toBeVisible()
})

test('a market added to the comparison stays after a reload', async ({ page }) => {
  await page.goto('/?market=de&mode=analyst')
  const radar = page.getByRole('region', { name: /^Compare markets/ })
  await radar.getByRole('button', { name: 'Remove Italy from the comparison' }).click()
  await radar.getByRole('combobox', { name: 'Add market' }).selectOption({ label: 'Spain' })

  await expect(page).toHaveURL(/compare=/)
  await page.reload()
  const legend = page.getByRole('list', { name: 'Compared markets' })
  await expect(legend).toContainText('Spain')
  await expect(legend).not.toContainText('Italy')
})

test('a heat map cell shows that market and month, and Back returns', async ({ page }) => {
  await page.goto('/?mode=analyst')
  await page.getByRole('button', { name: /^Germany, March 2026:/ }).click()

  await expect(page).toHaveURL(/market=de/)
  await expect(page).toHaveURL(/period=2026-03/)
  await expect(page.getByRole('heading', { level: 1, name: 'Germany' })).toBeVisible()

  await page.goBack()
  await expect(page).not.toHaveURL(/market=/)
})

test('the markets table sorts by revenue', async ({ page }) => {
  await page.goto('/?mode=analyst')
  const table = page.getByRole('region', { name: /^All markets/ })
  await table.getByRole('button', { name: /^Revenue/ }).click()

  await expect(table.getByRole('columnheader', { name: /^Revenue/ })).toHaveAttribute(
    'aria-sort',
    'descending',
  )
  await expect(table.getByRole('row').nth(1)).toContainText('China')
})

test('drilling into a region narrows the markets table to that region', async ({ page }) => {
  await page.goto('/?mode=analyst')
  await expect(page.getByRole('region', { name: /^All markets/ }).getByRole('rowheader')).toHaveCount(13)

  await page.goto('/?region=eu&mode=analyst')
  const table = page.getByRole('region', { name: /^Every market in Europe/ })
  await expect(table.getByRole('rowheader')).toHaveCount(5)
  await expect(table).not.toContainText('China')
})
