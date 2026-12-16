/**
 * `POST /api/vitals`: one Core Web Vitals measurement from the browser (see
 * `src/observability/web-vitals.ts`). The logic lives in `src/server/web-vitals.ts`; this file
 * only handles HTTP.
 */
import { createFileRoute } from '@tanstack/react-router'
import { receiveWebVital } from '#/server/web-vitals'

export const Route = createFileRoute('/api/vitals')({
  server: {
    handlers: {
      POST: ({ request }) => receiveWebVital(request),
    },
  },
})
