/**
 * Types for the build-time environment variables the client reads. All are optional: the app
 * runs without any of them.
 */
interface ImportMetaEnv {
  /** Sentry DSN. When empty, error tracking stays off and errors go to the console. */
  readonly VITE_SENTRY_DSN?: string
  /** Deployment environment shown in Sentry (e.g. `production`, `preview`). Defaults to the Vite mode. */
  readonly VITE_VERCEL_ENV?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
