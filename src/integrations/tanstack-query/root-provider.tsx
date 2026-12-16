/**
 * Creates the TanStack Query client that holds all server state (the dataset, alert rules).
 * One client per request on the server and one per browser tab, handed to the router as context.
 */
import { QueryClient } from '@tanstack/react-query'

export function getContext() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        // The dataset changes rarely; avoid refetching it every time a window regains focus.
        staleTime: 5 * 60 * 1000,
        refetchOnWindowFocus: false,
      },
    },
  })

  return { queryClient }
}
