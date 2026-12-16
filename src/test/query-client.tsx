/**
 * Test and story helper: a fresh TanStack Query client per test, with retries off so a failed
 * request fails at once instead of after the default back-off.
 */
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import type { ReactNode } from 'react'

/** A new client with no cache and no retries. */
export function createTestQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })
}

/** Wraps `children` in a provider for `client` (a fresh one by default). */
export function WithQueryClient({ client, children }: { client?: QueryClient; children: ReactNode }) {
  return <QueryClientProvider client={client ?? createTestQueryClient()}>{children}</QueryClientProvider>
}
