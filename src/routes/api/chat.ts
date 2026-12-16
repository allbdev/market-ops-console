/**
 * `POST /api/chat`: the mock assistant endpoint.
 *
 * Takes `{ question, context }`, picks an answer (a canned fixture, or a summary of the view in
 * `context`) and streams it as Server-Sent Events.
 * A port of the starter pack's reference route to a TanStack Start server route; the logic
 * lives in `src/server/mock-chat.ts`, this file only handles HTTP.
 */
import { createFileRoute } from '@tanstack/react-router'
import { ChatRequestSchema, FixturesFileSchema } from '#/contract/chat'
import { loadDataset } from '#/server/dataset'
import { pickAnswer, streamFixture } from '#/server/mock-chat'
import rawFixtures from '#/data/fixtures.json'

/** Delay between streamed words. Slow enough to see streaming, fast enough not to annoy. */
const TOKEN_DELAY_MS = 35

// Parsed once at module load: if the fixtures file ever breaks the contract, the server fails
// loudly on start instead of streaming malformed events to users.
const fixtures = FixturesFileSchema.parse(rawFixtures)

export const Route = createFileRoute('/api/chat')({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const body: unknown = await request.json().catch(() => null)
        const parsed = ChatRequestSchema.safeParse(body)
        if (!parsed.success) {
          return Response.json(
            { error: 'Invalid request', issues: parsed.error.issues.map((issue) => issue.message) },
            { status: 400 },
          )
        }

        const fixture = pickAnswer(parsed.data.question, parsed.data.context, fixtures, loadDataset())
        // request.signal aborts when the client disconnects (for example after pressing Stop),
        // which ends the stream on the server too.
        const stream = streamFixture(fixture, { delayMs: TOKEN_DELAY_MS, signal: request.signal })

        return new Response(stream, {
          headers: {
            'Content-Type': 'text/event-stream; charset=utf-8',
            'Cache-Control': 'no-cache, no-transform',
            Connection: 'keep-alive',
          },
        })
      },
    },
  },
})
