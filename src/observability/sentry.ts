/**
 * Starts Sentry error tracking in the browser and routes `reportError` to it.
 *
 * This module is imported on demand by `start.ts`, and only when a DSN is configured, so a
 * build without `VITE_SENTRY_DSN` never downloads the Sentry SDK. Errors only: no performance
 * tracing or session replay, which would add weight and collect more than a demo needs, and the
 * SDK's default of not sending personal data (IP addresses, cookies) is kept.
 */
import * as Sentry from '@sentry/react'
import { setErrorReporter } from './report-error'

/**
 * Initialises Sentry and makes it the error reporter.
 *
 * @param dsn The project's DSN (public by design: it only allows sending events).
 * @param environment Shown in Sentry to tell production from previews, e.g. `production`.
 */
export function initSentry(dsn: string, environment: string): void {
  Sentry.init({ dsn, environment })
  setErrorReporter((error, tags) => Sentry.captureException(error, { tags }))
}
