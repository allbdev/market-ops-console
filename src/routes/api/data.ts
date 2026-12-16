/**
 * `GET /api/data`: the dataset, validated against the contract.
 *
 * Stands in for a real analytics API. The browser fetches it through TanStack Query
 * (`state/dataset-query.ts`) and validates the response again with Zod, as it would with any
 * service it doesn't control.
 */
import { createFileRoute } from '@tanstack/react-router'
import { loadDataset } from '#/server/dataset'

export const Route = createFileRoute('/api/data')({
  server: {
    handlers: {
      GET: () =>
        Response.json(loadDataset(), {
          // The data only changes with a deploy: let browsers and the CDN reuse it for a while.
          headers: { 'Cache-Control': 'public, max-age=300, s-maxage=3600' },
        }),
    },
  },
})
