/** Tests for the vitals endpoint's handler: 204 and one log line when valid, 400 otherwise. */
import { afterEach, describe, expect, it, vi } from 'vitest'
import { receiveWebVital, webVitalLogLine } from './web-vitals'

function post(body: string) {
  // sendBeacon posts a string, which arrives as text/plain, so the tests do the same.
  return new Request('http://localhost/api/vitals', { method: 'POST', body })
}

describe('receiveWebVital', () => {
  afterEach(() => vi.restoreAllMocks())

  it('logs a valid measurement and answers 204 with no body', async () => {
    const consoleInfo = vi.spyOn(console, 'info').mockImplementation(() => undefined)
    const response = await receiveWebVital(
      post(JSON.stringify({ name: 'LCP', value: 812.4, rating: 'good', id: 'v6-1', path: '/' })),
    )
    expect(response.status).toBe(204)
    expect(await response.text()).toBe('')
    expect(consoleInfo).toHaveBeenCalledWith('[web-vital] LCP 812ms good /')
  })

  it('answers 400 for a body that is not JSON or not a measurement, without logging', async () => {
    const consoleInfo = vi.spyOn(console, 'info').mockImplementation(() => undefined)
    expect((await receiveWebVital(post('not json'))).status).toBe(400)
    expect((await receiveWebVital(post(JSON.stringify({ name: 'LCP' })))).status).toBe(400)
    expect(consoleInfo).not.toHaveBeenCalled()
  })
})

describe('webVitalLogLine', () => {
  it('shows layout shift as a score, not milliseconds', () => {
    expect(webVitalLogLine({ name: 'CLS', value: 0.0012, rating: 'good', id: 'v6-2', path: '/alerts' })).toBe(
      '[web-vital] CLS 0.001 good /alerts',
    )
  })
})
