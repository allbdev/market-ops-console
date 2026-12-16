/**
 * The dataset as server state, through TanStack Query.
 *
 * One query, shared by every component: the route loader starts it, components read it with
 * `useDataset()`, and the cache means it is fetched once. During server rendering the data is
 * read directly (no HTTP call from the server to itself) and handed to the browser with the
 * page; in the browser it comes from `GET /api/data` and is validated with Zod.
 */
import { queryOptions, useSuspenseQuery } from '@tanstack/react-query'
import { createIsomorphicFn } from '@tanstack/react-start'
import { DatasetSchema } from '#/contract/dataset'
import type { Dataset } from '#/contract/dataset'
import { loadDataset } from '#/server/dataset'

const fetchDataset = createIsomorphicFn()
  .server((): Dataset => loadDataset())
  .client(async (): Promise<Dataset> => {
    const response = await fetch('/api/data')
    if (!response.ok) throw new Error(`Could not load the dataset (HTTP ${response.status})`)
    return DatasetSchema.parse(await response.json())
  })

/** Query options for the dataset. Use with `queryClient.ensureQueryData` in loaders. */
export const datasetQueryOptions = queryOptions({
  queryKey: ['dataset'],
  queryFn: async () => fetchDataset(),
  // The dataset only changes with a deploy, so there is nothing to refetch during a session.
  staleTime: Infinity,
})

/**
 * The parsed dataset. Suspends until it is loaded, so callers always get data, never
 * `undefined`; loading and error states are handled by the route's boundaries.
 */
export function useDataset(): Dataset {
  return useSuspenseQuery(datasetQueryOptions).data
}
