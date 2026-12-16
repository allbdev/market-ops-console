/**
 * Test helper: renders a component inside a real TanStack Router (memory history), for
 * components that draw router `Link`s. Unit tests only; Storybook's framework already wraps
 * every story in a router.
 *
 * The router has a single root route that renders `ui`, so links to other paths get a real
 * `href` (and navigate in memory) without the app's route tree or its loaders.
 */
import { RouterProvider, createMemoryHistory, createRootRoute, createRouter } from '@tanstack/react-router'
import { act, render } from '@testing-library/react'
import type { ReactNode } from 'react'

/** Renders `ui` at `path` inside a memory router and waits for the router to be ready. */
export async function renderWithRouter(ui: ReactNode, { path = '/' }: { path?: string } = {}) {
  const rootRoute = createRootRoute({ component: () => ui })
  const router = createRouter({
    routeTree: rootRoute,
    history: createMemoryHistory({ initialEntries: [path] }),
  })
  await act(async () => {
    await router.load()
  })
  const result = render(<RouterProvider router={router} />)
  return { ...result, router }
}
