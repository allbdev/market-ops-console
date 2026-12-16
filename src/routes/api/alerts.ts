/**
 * `GET /api/alerts` and `PUT /api/alerts`: the saved alert rules.
 *
 * GET returns the list; PUT replaces it (the client sends the whole list, which keeps the mock
 * simple and makes a save all-or-nothing). The body is validated against the contract, so a
 * duplicate name or an out-of-range threshold is refused here too, not only in the form.
 *
 * `?fail=1` makes a PUT fail on purpose, so the optimistic update and its rollback can be shown
 * (the alert page's "make the next save fail" switch). The logic lives in
 * `src/server/alert-store.ts`; this file only handles HTTP.
 */
import { createFileRoute } from '@tanstack/react-router'
import { readAlertRules, replaceAlertRules } from '#/server/alert-store'

/** A save takes a moment, like a real one, so the "Saving" state is visible. */
const SAVE_DELAY_MS = 600

export const Route = createFileRoute('/api/alerts')({
  server: {
    handlers: {
      GET: () => Response.json(readAlertRules(), { headers: { 'Cache-Control': 'no-store' } }),
      PUT: async ({ request }) => {
        await new Promise((resolve) => setTimeout(resolve, SAVE_DELAY_MS))

        if (new URL(request.url).searchParams.get('fail') === '1') {
          return Response.json({ error: 'Simulated failure: the rules were not saved.' }, { status: 503 })
        }

        const body: unknown = await request.json().catch(() => null)
        const result = replaceAlertRules(body)
        if (!result.ok)
          return Response.json({ error: 'Invalid rules', issues: result.issues }, { status: 400 })
        return Response.json(result.rules)
      },
    },
  },
})
