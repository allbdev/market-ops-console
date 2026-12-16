/**
 * Measures Core Web Vitals in the browser with the `web-vitals` library and sends each one to
 * `POST /api/vitals`, where the server logs it.
 *
 * Loaded on demand by `start.ts` after the page starts, so it never delays the first paint.
 */
import { onCLS, onFCP, onINP, onLCP, onTTFB } from 'web-vitals'
import type { Metric } from 'web-vitals'
import type { WebVital } from '#/contract/web-vital'

const VITALS_ENDPOINT = '/api/vitals'

/** Turns a library metric into the contract's shape. */
export function toWebVital(metric: Metric, path: string): WebVital {
  return {
    name: metric.name,
    value: metric.value,
    rating: metric.rating,
    id: metric.id,
    navigationType: metric.navigationType,
    path,
  }
}

function send(metric: Metric): void {
  const body = JSON.stringify(toWebVital(metric, window.location.pathname))
  // sendBeacon survives the page being closed, which is when CLS and INP are usually final.
  const queued = typeof navigator.sendBeacon === 'function' && navigator.sendBeacon(VITALS_ENDPOINT, body)
  if (!queued) {
    void fetch(VITALS_ENDPOINT, {
      method: 'POST',
      body,
      keepalive: true,
      headers: { 'Content-Type': 'application/json' },
    }).catch(() => {
      // Losing a measurement is fine; it must never surface as an error to the user.
    })
  }
}

/** Starts measuring. Each metric is sent when the library considers it ready. Call once. */
export function reportWebVitals(): void {
  onCLS(send)
  onFCP(send)
  onINP(send)
  onLCP(send)
  onTTFB(send)
}
