/**
 * Builds the router: the generated route tree, the shared Query client as context, and the
 * SSR integration that hands data fetched on the server over to the browser cache.
 */
import { createRouter as createTanStackRouter } from '@tanstack/react-router'
import { setupRouterSsrQueryIntegration } from '@tanstack/react-router-ssr-query'
import { routeTree } from './routeTree.gen'
import { getContext } from './integrations/tanstack-query/root-provider'

export function getRouter() {
  const context = getContext()

  const router = createTanStackRouter({
    routeTree,
    context,
    scrollRestoration: true,
    // The dashboard column scrolls on its own (the window doesn't, on wide screens), so a
    // navigation that resets scroll has to reset that column too, not only the window.
    scrollToTopSelectors: ['window', '#dashboard'],
    defaultPreload: 'intent',
    defaultPreloadStaleTime: 0,
  })

  setupRouterSsrQueryIntegration({ router, queryClient: context.queryClient })

  return router
}

declare module '@tanstack/react-router' {
  interface Register {
    router: ReturnType<typeof getRouter>
  }
}
