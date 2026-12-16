/**
 * Receives Web Vitals measurements from the browser. The demo has no analytics store, so each
 * valid measurement becomes one log line (visible in the Vercel function logs); a real product
 * would forward them to its monitoring.
 *
 * Kept apart from the route file so it can be tested by calling it with a `Request`.
 */
import { WebVitalSchema } from '#/contract/web-vital'
import type { WebVital } from '#/contract/web-vital'

/** Formats one measurement as a single log line, e.g. `[web-vital] LCP 812ms good /alerts`. */
export function webVitalLogLine(vital: WebVital): string {
  const value = vital.name === 'CLS' ? vital.value.toFixed(3) : `${Math.round(vital.value)}ms`
  return `[web-vital] ${vital.name} ${value} ${vital.rating} ${vital.path}`
}

/**
 * Handles `POST /api/vitals`: 204 for a valid measurement (logged), 400 otherwise.
 *
 * The body is read as text and parsed here because `navigator.sendBeacon` sends a plain-text
 * content type, not JSON.
 */
export async function receiveWebVital(request: Request): Promise<Response> {
  let body: unknown
  try {
    body = JSON.parse(await request.text())
  } catch {
    return Response.json({ error: 'Body is not JSON' }, { status: 400 })
  }
  const result = WebVitalSchema.safeParse(body)
  if (!result.success) return Response.json({ error: 'Invalid measurement' }, { status: 400 })
  console.info(webVitalLogLine(result.data))
  return new Response(null, { status: 204 })
}
