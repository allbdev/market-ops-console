/**
 * Whole-page accessibility checks on the production build.
 *
 * Story tests run axe on each component alone; this runs it on the assembled pages, where
 * landmarks, heading order, duplicate ids and colour contrast against real backgrounds can
 * only be judged together. It also checks that "reduce motion" really stops motion.
 */
import { AxeBuilder } from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'

const WCAG_21_AA = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']

async function expectNoViolations(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(WCAG_21_AA).analyze()
  // Listing id and targets makes a failure readable without opening the trace.
  const violations = results.violations.map((violation) => ({
    rule: violation.id,
    targets: violation.nodes.map((node) => node.target.join(' ')),
  }))
  expect(violations).toEqual([])
}

const PAGES = [
  { name: 'the executive dashboard', path: '/' },
  { name: 'the analyst dashboard', path: '/?mode=analyst' },
  { name: 'a region, in the analyst view', path: '/?region=eu&mode=analyst' },
  { name: 'a market', path: '/?market=de' },
  { name: 'a product of a market', path: '/?market=de&product=veltrix' },
  { name: 'the alert rules page', path: '/alerts' },
]

for (const { name, path } of PAGES) {
  test(`${name} has no WCAG 2.1 AA violations`, async ({ page }) => {
    await page.goto(path)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await expectNoViolations(page)
  })
}

test('the alert form with its errors showing has no violations', async ({ page }) => {
  await page.goto('/alerts')
  await page.getByRole('button', { name: 'Create rule' }).click()
  await expect(page.getByRole('alert').filter({ hasText: 'to save the rule' })).toBeVisible()
  await expectNoViolations(page)
})

test('a finished assistant answer, with its evidence, has no violations', async ({ page }) => {
  await page.goto('/')
  const assistant = page.getByRole('complementary', { name: 'Assistant' })
  await assistant.getByRole('button', { name: 'Why did Germany’s revenue dip in March 2026?' }).click()
  const answer = assistant.getByRole('article', { name: 'Assistant answer' })
  await expect(answer).toHaveAttribute('aria-busy', 'false', { timeout: 15_000 })
  await expectNoViolations(page)
})

test.describe('with reduced motion', () => {
  test.use({ reducedMotion: 'reduce' })

  test('nothing keeps animating, even while an answer streams', async ({ page }) => {
    await page.goto('/')
    const assistant = page.getByRole('complementary', { name: 'Assistant' })
    await assistant.getByRole('button', { name: 'Give me a full summary of the portfolio' }).click()
    const answer = assistant.getByRole('article', { name: 'Assistant answer' })
    await expect(answer).toHaveAttribute('aria-busy', 'true')

    // The streaming caret is the one looping animation on screen. Under reduced motion it isn't
    // drawn as an animation at all, and every other animation or transition is cut to a single
    // frame, so nothing that runs longer than that is left.
    const running = await page.evaluate(() =>
      document
        .getAnimations()
        .filter((animation) => {
          const duration = Number(animation.effect?.getComputedTiming().duration ?? 0)
          return animation.playState === 'running' && duration > 1
        })
        .map((animation) => (animation instanceof CSSAnimation ? animation.animationName : 'transition')),
    )
    expect(running).toEqual([])
  })
})
