/**
 * One place every caught error goes: crashed sections, failed chat answers, failed saves.
 *
 * Error tracking is optional (Sentry runs only when a DSN is configured, see `sentry.ts`), and
 * it loads after the page starts. So this module holds a replaceable reporter: until one is
 * set, errors go to the console, which is also what tests and local development see.
 */

/** Short labels that make errors searchable in the tracker, e.g. `{ feature: 'chat' }`. */
export type ErrorTags = Record<string, string>

/** Sends one error, with its tags, to wherever errors are tracked. */
export type ErrorReporter = (error: unknown, tags: ErrorTags) => void

let currentReporter: ErrorReporter | null = null

/** Replaces where errors go. `null` goes back to the console. Called once Sentry has started. */
export function setErrorReporter(reporter: ErrorReporter | null): void {
  currentReporter = reporter
}

/**
 * Reports an error that the app caught and handled (the user already sees a message), so it
 * still reaches error tracking.
 *
 * @param error The thrown value, or an `Error` built to describe a failure that wasn't thrown.
 * @param tags Where it happened, e.g. `{ feature: 'alerts' }` or `{ section: 'Revenue trend' }`.
 */
export function reportError(error: unknown, tags: ErrorTags): void {
  if (currentReporter) currentReporter(error, tags)
  else console.error('[reported error]', tags, error)
}
