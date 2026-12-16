/**
 * Starts the browser-side observability: error tracking (when configured) and Web Vitals.
 *
 * Both are imported on demand, so neither adds to the code the first paint waits for. The cost
 * is that an error thrown before Sentry finishes loading goes to the console only.
 */

let started = false

/**
 * Starts error tracking and Web Vitals reporting, once per page load. Does nothing on the
 * server. Sentry starts only when `VITE_SENTRY_DSN` is set at build time.
 */
export function startObservability(): void {
  if (started || typeof window === 'undefined') return
  started = true

  const dsn = import.meta.env.VITE_SENTRY_DSN
  if (dsn) {
    const environment = import.meta.env.VITE_VERCEL_ENV ?? import.meta.env.MODE
    void import('./sentry').then(({ initSentry }) => initSentry(dsn, environment))
  }
  void import('./web-vitals').then(({ reportWebVitals }) => reportWebVitals())
}
