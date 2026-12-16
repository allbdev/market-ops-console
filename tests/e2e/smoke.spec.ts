/**
 * Smoke tests: the app loads with real data, the URL drives the view, and both API routes work.
 * The full happy path (map click, ask, citation drill-down) is added with the features.
 */
import { expect, test } from '@playwright/test'

test('the console page loads the portfolio numbers', async ({ page }) => {
  await page.goto('/')
  await expect(page).toHaveTitle('Market Ops Console')
  await expect(page.getByRole('heading', { level: 1, name: 'Portfolio' })).toBeVisible()
  await expect(page.getByText('$22.9M')).toBeVisible()
  await expect(page.getByText('6 of 13')).toBeVisible()
})

test('the URL drills into Germany in March 2026', async ({ page }) => {
  await page.goto('/?market=de&period=2026-03')
  await expect(page.getByRole('heading', { level: 1, name: 'Germany' })).toBeVisible()
  await expect(page.getByRole('navigation', { name: 'Drill path' })).toHaveText(
    'Portfolio › Europe › Germany',
  )
  await expect(page.getByText('-31.0%')).toBeVisible()
})

test('a broken link falls back to a valid view instead of an error', async ({ page }) => {
  await page.goto('/?market=atlantis&mode=boss')
  await expect(page.getByRole('heading', { level: 1, name: 'Portfolio' })).toBeVisible()
})

test('the data endpoint serves the dataset', async ({ request }) => {
  const response = await request.get('/api/data')
  expect(response.ok()).toBe(true)
  const body = (await response.json()) as { markets: Array<unknown>; series: Array<unknown> }
  expect(body.markets).toHaveLength(13)
  expect(body.series).toHaveLength(1560)
})

test('the chat endpoint streams tokens and ends with a done event', async ({ request }) => {
  const response = await request.post('/api/chat', { data: { question: 'Why did Germany dip?' } })

  expect(response.ok()).toBe(true)
  expect(response.headers()['content-type']).toContain('text/event-stream')

  const body = await response.text()
  expect(body).toContain('"type":"token"')
  expect(body.trimEnd().split('\n\n').at(-1)).toContain('"type":"done"')
})

test('the chat endpoint rejects an empty question', async ({ request }) => {
  const response = await request.post('/api/chat', { data: { question: '   ' } })
  expect(response.status()).toBe(400)
})
