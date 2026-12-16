/**
 * Smoke test: the app loads, and the mock assistant streams a full answer over SSE.
 * The full happy path (map click, ask, citation drill-down) is added with the features.
 */
import { expect, test } from '@playwright/test'

test('the console page loads', async ({ page }) => {
  await page.goto('/')
  await expect(page).toHaveTitle('Market Ops Console')
  await expect(page.getByRole('heading', { level: 1, name: 'Portfolio health' })).toBeVisible()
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
