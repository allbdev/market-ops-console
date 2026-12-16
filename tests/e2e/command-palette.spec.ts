/**
 * Command palette journeys on the production build: jump to a market by keyboard, keeping the
 * period, and switch the view from the palette. Also runs axe on the open palette, which the
 * whole-page checks never see because it is closed on load.
 */
import { AxeBuilder } from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

test('Ctrl+K finds Germany, Enter drills in and keeps the period, and the palette switches views', async ({
  page,
}) => {
  await page.goto('/?period=2026-03')
  // The shortcut is only listened for once the page has hydrated; the trigger is a sign of that.
  await expect(page.getByRole('button', { name: 'Search markets and products' })).toBeVisible()

  await page.keyboard.press('Control+k')
  const palette = page.getByRole('dialog', { name: 'Search markets and products' })
  await expect(palette).toBeVisible()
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
  await page.getByRole('button', { name: 'Search markets and products' }).click()
  const palette = page.getByRole('dialog', { name: 'Search markets and products' })
  await expect(palette).toBeVisible()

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
