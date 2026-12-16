/**
 * MSW request handlers for `POST /api/chat`, used by Storybook stories.
 *
 * They run the same functions as the real server route (`pickAnswer`, `streamFixture` from
 * `server/mock-chat.ts`), so a story streams exactly what the deployed endpoint would, without
 * a server. Variants cover a slow stream (to see the streaming state) and a service failure.
 */
import { http, HttpResponse } from 'msw'
import { ChatRequestSchema, FixturesFileSchema } from '#/contract/chat'
import rawFixtures from '#/data/fixtures.json'
import { pickAnswer, streamFixture } from '#/server/mock-chat'
import { dataset } from './dataset'

const fixtures = FixturesFileSchema.parse(rawFixtures)

const SSE_HEADERS = { 'Content-Type': 'text/event-stream; charset=utf-8' }

/**
 * Answers like the real endpoint. `delayMs` is the pause between words: small by default so
 * story tests finish quickly, large to hold an answer in its streaming state.
 */
export function chatHandler({ delayMs = 5 }: { delayMs?: number } = {}) {
  return http.post('/api/chat', async ({ request }) => {
    const parsed = ChatRequestSchema.safeParse(await request.json())
    if (!parsed.success) return HttpResponse.json({ error: 'Invalid request' }, { status: 400 })

    const fixture = pickAnswer(parsed.data.question, parsed.data.context, fixtures, dataset)
    return new HttpResponse(streamFixture(fixture, { delayMs, signal: request.signal }), {
      headers: SSE_HEADERS,
    })
  })
}

/** The service is down: every request fails before any answer streams. */
export function chatUnavailableHandler() {
  return http.post('/api/chat', () => new HttpResponse(null, { status: 503 }))
}
