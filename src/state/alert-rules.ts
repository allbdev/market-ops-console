/**
 * The alert rules as server state, through TanStack Query.
 *
 * Reading works like the dataset query: the route loader starts it, server rendering reads the
 * store directly, and the browser fetches `GET /api/alerts` and validates it with Zod.
 *
 * Saving is optimistic. The new list goes into the cache at once, so a rule appears (and its
 * markers show on the dashboard) before the server answers. If the save fails, the cache goes
 * back to exactly what it was, and the caller is told so it can offer a retry. The list is
 * refetched after every save either way, so the cache ends up matching the server.
 */
import { queryOptions, useMutation, useQueryClient, useSuspenseQuery } from '@tanstack/react-query'
import { createIsomorphicFn } from '@tanstack/react-start'
import { AlertRuleListSchema } from '#/contract/alert-rule'
import type { AlertRule } from '#/contract/alert-rule'
import { readAlertRules } from '#/server/alert-store'

const ALERT_RULES_KEY = ['alert-rules'] as const

const fetchAlertRules = createIsomorphicFn()
  .server((): Array<AlertRule> => readAlertRules())
  .client(async (): Promise<Array<AlertRule>> => {
    const response = await fetch('/api/alerts')
    if (!response.ok) throw new Error(`Could not load the alert rules (HTTP ${response.status})`)
    return AlertRuleListSchema.parse(await response.json())
  })

/** Query options for the alert rules. Use with `queryClient.ensureQueryData` in loaders. */
export const alertRulesQueryOptions = queryOptions({
  queryKey: ALERT_RULES_KEY,
  queryFn: async () => fetchAlertRules(),
})

/** The saved alert rules. Suspends until they are loaded, like `useDataset`. */
export function useAlertRules(): Array<AlertRule> {
  return useSuspenseQuery(alertRulesQueryOptions).data
}

/** What a save sends: the full new list, and whether to make the server fail on purpose. */
export interface SaveAlertRulesInput {
  rules: Array<AlertRule>
  /** Asks the mock API to fail this save (`?fail=1`), to show the rollback. */
  simulateFailure?: boolean
}

/** Sends the list to `PUT /api/alerts`. Throws when the server refuses or fails. */
export async function putAlertRules({
  rules,
  simulateFailure = false,
}: SaveAlertRulesInput): Promise<Array<AlertRule>> {
  const response = await fetch(simulateFailure ? '/api/alerts?fail=1' : '/api/alerts', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(rules),
  })
  if (!response.ok) throw new Error(`The rules were not saved (HTTP ${response.status})`)
  return AlertRuleListSchema.parse(await response.json())
}

/**
 * Saves the full list of rules, optimistically.
 *
 * Returns TanStack Query's mutation. Pass per-call callbacks to `mutate` for what the screen
 * should do (`onError` to show a toast with Retry). `variables` and `isPending` say which list
 * is being saved, so the page can mark the new rule as "Saving".
 */
export function useSaveAlertRules() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: putAlertRules,
    onMutate: async ({ rules }) => {
      // Stop an in-flight refetch from overwriting the optimistic list when it lands.
      await queryClient.cancelQueries({ queryKey: ALERT_RULES_KEY })
      const previousRules = queryClient.getQueryData<Array<AlertRule>>(ALERT_RULES_KEY)
      queryClient.setQueryData(ALERT_RULES_KEY, rules)
      return { previousRules }
    },
    onError: (_error, _input, context) => {
      if (context?.previousRules) queryClient.setQueryData(ALERT_RULES_KEY, context.previousRules)
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: ALERT_RULES_KEY }),
  })
}
