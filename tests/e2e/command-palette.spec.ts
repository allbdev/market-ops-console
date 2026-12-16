/**
 * Command palette journeys on the production build: jump to a market by keyboard, keeping the
 * period, and switch the view from the palette. Also runs axe on the open palette, which the
 * whole-page checks never see because it is closed on load.
 */
import { AxeBuilder } from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'

/**
 * Opens the palette and waits for it. The Search button is server-rendered, so seeing it doesn't
 * mean the page has hydrated: a key press or click that lands before hydration does nothing (it
 * failed this way in CI). So try again until the dialog shows.
 */
async function openPalette(page: Page, how: 'shortcut' | 'button') {
  const palette = page.getByRole('dialog', { name: 'Search markets and products' })
  await expect(async () => {
    if (how === 'shortcut') await page.keyboard.press('Control+k')
    else await page.getByRole('button', { name: 'Search markets and products' }).click()
    await expect(palette).toBeVisible({ timeout: 1000 })
  }).toPass({ timeout: 10_000 })
  return palette
}

test('Ctrl+K finds Germany, Enter drills in and keeps the period, and the palette switches views', async ({
  page,
}) => {
  await page.goto('/?period=2026-03')
  const palette = await openPalette(page, 'shortcut')
  await palette.getByRole('combobox').fill('germ')
  await page.keyboard.press('Enter')

  await expect(palette).toBeHidden()
  await expect(page).toHaveURL(/[?&]market=de\b/)
  await expect(page).toHaveURL(/[?&]period=2026-03\b/)
  await expect(page.getByRole('heading', { level: 1, name: 'Germany' })).toBeVisible()

  await page.getByRole('button', { name: 'Search markets and products' }).click()
  await page.getByRole('option', { name: 'Analyst view' }).click()
  await expect(page).toHaveURL(/[?&]mode=analyst\b/)
  await expect(page).toHaveURL(/[?&]market=de\b/)
})

test('the open palette, with and without matches, has no WCAG 2.1 AA violations', async ({ page }) => {
  await page.goto('/')
  const palette = await openPalette(page, 'button')

  const check = async () => {
    // The dialog fades in. Measured mid-fade, its text is half transparent and axe reports low
    // contrast that no user sees once it settles (it failed about one run in four), so wait.
    await page.waitForFunction(() =>
      document.getAnimations().every((animation) => animation.playState !== 'running'),
    )
    const results = await new AxeBuilder({ page })
      .include('[role="dialog"]')
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze()
    expect(results.violations.map((violation) => violation.id)).toEqual([])
  }
  await check()
  await palette.getByRole('combobox').fill('atlantis')
  await expect(palette.getByText('Nothing matches “atlantis”.')).toBeVisible()
  await check()
})
