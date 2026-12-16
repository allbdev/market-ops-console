/**
 * A stand-in for `/api/alerts`, for stories (MSW) and unit tests (a `fetch` stub).
 *
 * Both answer with the real server logic (`server/alert-store.ts`): a PUT is validated against
 * the contract and replaces the stored list, so a later read sees what was saved. Options make
 * a save slow (to see the "Saving" state) or fail (to see the rollback and the Retry toast).
 */
import { http } from 'msw'
import { readAlertRules, replaceAlertRules } from '#/server/alert-store'

export interface AlertsApiOptions {
  /** Every PUT fails with a 503, as if the service were down. */
  failPut?: boolean
  /** How long a PUT takes, in milliseconds. */
  delayMs?: number
}

/** Answers one request to `/api/alerts` the way the server route does. */
export async function respondToAlertsRequest(
  request: Request,
  { failPut = false, delayMs = 20 }: AlertsApiOptions = {},
): Promise<Response> {
  if (request.method === 'GET') return Response.json(readAlertRules())
  if (request.method !== 'PUT') return new Response(null, { status: 405 })

  await new Promise((resolve) => setTimeout(resolve, delayMs))
  const failRequested = new URL(request.url).searchParams.get('fail') === '1'
  if (failPut || failRequested) {
    return Response.json({ error: 'Simulated failure: the rules were not saved.' }, { status: 503 })
  }

  const result = replaceAlertRules(await request.json())
  if (!result.ok) return Response.json({ error: 'Invalid rules', issues: result.issues }, { status: 400 })
  return Response.json(result.rules)
}

/** MSW handlers for stories: `msw.use(...alertsHandlers())`. */
export function alertsHandlers(options: AlertsApiOptions = {}) {
  return [http.all('/api/alerts', ({ request }) => respondToAlertsRequest(request, options))]
}

/**
 * A `fetch` for unit tests (`vi.stubGlobal('fetch', alertsFetch())`). jsdom's environment has
 * no server to resolve `/api/alerts` against, so relative URLs are read against localhost.
 */
export function alertsFetch(options: AlertsApiOptions = {}) {
  return async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    const url = new URL(input instanceof Request ? input.url : String(input), 'http://localhost')
    return respondToAlertsRequest(new Request(url, init), options)
  }
}
