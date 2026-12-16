/**
 * A stand-in for the router's link builder, for tests and stories of dashboard components.
 *
 * Produces the same short URLs the app does (`/?market=de`), so links in a story look real and
 * tests can assert where a link points, without mounting a router.
 */
import type { Scope } from '#/domain/scope'
import { searchForScope } from '#/state/view-state'

/** The URL that shows `scope` from a default view, e.g. `/?region=eu`. */
export function hrefForScope(scope: Scope): string {
  const search = searchForScope(scope)
  const params = new URLSearchParams()
  for (const key of ['region', 'market', 'product'] as const) {
    const value = search[key]
    if (value !== undefined) params.set(key, value)
  }
  const query = params.toString()
  return query ? `/?${query}` : '/'
}
