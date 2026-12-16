/**
 * Incremental Server-Sent Events parser for the chat stream.
 *
 * Network chunks don't line up with events: one chunk can hold half an event, or three. The
 * parser keeps the unfinished tail in a buffer and returns only complete events, each
 * validated against the chat contract. Pure logic, no I/O, so every split case is unit tested.
 *
 * Supports the subset of SSE the contract uses: `data:` lines, events separated by a blank
 * line, any line ending (LF, CRLF or CR). Comment lines (`:`) and other fields are ignored.
 */
import { ChatEventSchema } from '#/contract/chat'
import type { ChatEvent } from '#/contract/chat'

/** What the UI shows when a message breaks the contract. Wording is for users, not developers. */
export const UNREADABLE_EVENT_MESSAGE = 'The assistant sent a response the app could not read.'

export interface SseParser {
  /** Feeds the next chunk of text and returns the events it completed (possibly none). */
  push: (chunk: string) => Array<ChatEvent>
  /** Parses whatever is left when the stream ends without a final blank line. */
  flush: () => Array<ChatEvent>
}

/**
 * Parses one event block (the lines between blank lines).
 * Returns `null` for blocks with no data, such as keep-alive comments.
 */
function parseEventBlock(block: string): ChatEvent | null {
  const dataLines = block
    .split('\n')
    .filter((line) => line.startsWith('data:'))
    // The spec strips exactly one space after the colon, if present.
    .map((line) => line.slice('data:'.length).replace(/^ /, ''))

  if (dataLines.length === 0) return null

  try {
    const parsed = ChatEventSchema.safeParse(JSON.parse(dataLines.join('\n')))
    if (parsed.success) return parsed.data
  } catch {
    // Not JSON: handled below like any other contract violation.
  }
  // A malformed event becomes an error event, so the UI shows a clear failure instead of
  // silently dropping part of an answer.
  return { type: 'error', message: UNREADABLE_EVENT_MESSAGE }
}

/** Creates a parser with its own buffer. Use one parser per response stream. */
export function createSseParser(): SseParser {
  let buffer = ''

  return {
    push(chunk) {
      buffer += chunk
      // A chunk ending in "\r" may be the first half of "\r\n": hold it until the next chunk.
      const heldBack = buffer.endsWith('\r') ? '\r' : ''
      const complete = buffer.slice(0, buffer.length - heldBack.length).replace(/\r\n?/g, '\n')

      const blocks = complete.split('\n\n')
      buffer = (blocks.pop() ?? '') + heldBack

      return blocks.map(parseEventBlock).filter((event): event is ChatEvent => event !== null)
    },

    flush() {
      const rest = buffer.replace(/\r\n?/g, '\n').trim()
      buffer = ''
      if (rest === '') return []
      const event = parseEventBlock(rest)
      return event ? [event] : []
    },
  }
}
