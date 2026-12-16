/**
 * The app shell: the HTML document every page renders into.
 *
 * Holds the <head> (title, viewport, stylesheet), the router context (the TanStack Query
 * client, so loaders and components share one cache), and the developer tools, which are
 * only included in development builds.
 */
import { HeadContent, Scripts, createRootRouteWithContext } from '@tanstack/react-router'
import { Toaster } from '#/ui/toaster'
import { lazy, Suspense } from 'react'
import type { QueryClient } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import appCss from '../styles.css?url'

/** What every route can read from `context`: the shared server-state cache. */
interface RouterContext {
  queryClient: QueryClient
}

// Loaded lazily and only in development, so the devtools never reach the production bundle.
const DevTools = import.meta.env.DEV ? lazy(() => import('#/integrations/devtools')) : null

export const Route = createRootRouteWithContext<RouterContext>()({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: 'Market Ops Console' },
      {
        name: 'description',
        content: 'Portfolio performance across markets, with an AI assistant that cites its data.',
      },
    ],
    links: [{ rel: 'stylesheet', href: appCss }],
  }),
  shellComponent: RootDocument,
})

function RootDocument({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        {DevTools ? (
          <Suspense fallback={null}>
            <DevTools />
          </Suspense>
        ) : null}
        {/* One toast region for the whole app (save failures with Retry). Bottom-left, away from
            the assistant panel on the right. */}
        <Toaster />
        <Scripts />
      </body>
    </html>
  )
}
