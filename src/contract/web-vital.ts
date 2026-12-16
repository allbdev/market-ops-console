/**
 * The contract for one Core Web Vitals measurement, sent by the browser to `POST /api/vitals`.
 *
 * Mirrors the fields of the `web-vitals` library's metric that are worth keeping, plus the
 * page path, since one session can measure several pages.
 */
import { z } from 'zod'

/** The metrics reported. INP replaced FID as a Core Web Vital, so FID isn't sent. */
export const WebVitalNameSchema = z.enum(['CLS', 'FCP', 'INP', 'LCP', 'TTFB'])

export const WebVitalSchema = z.object({
  name: WebVitalNameSchema,
  /** Milliseconds for timings; a unitless score for CLS. */
  value: z.number().nonnegative(),
  /** Google's bands for the metric. */
  rating: z.enum(['good', 'needs-improvement', 'poor']),
  /** Unique per page load and metric, so repeated reports of one metric can be merged. */
  id: z.string().min(1).max(100),
  navigationType: z.string().max(40).optional(),
  /** The page's path, without the query string (view state isn't useful here). */
  path: z.string().startsWith('/').max(200),
})

export type WebVital = z.infer<typeof WebVitalSchema>
