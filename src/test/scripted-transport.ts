/**
 * A chat transport driven by the test, instead of the network.
 *
 * The chat hook takes a `ChatTransport`, so tests can hand it this one and decide exactly when
 * each event arrives, with no timers and no faked `fetch`. Each question opens a channel; the
 * test pushes events into the latest one and ends or fails it. Aborting (Stop) ends the
 * channel the way a real cancelled request would.
 */
import type { ChatTransport } from '#/chat/chat-client'
import type { ChatContext, ChatEvent } from '#/contract/chat'

interface Channel {
  question: string
  /** The view sent with the question, if any. */
  context: ChatContext | undefined
  signal: AbortSignal
  emit: (event: ChatEvent) => void
  end: () => void
  fail: (error: unknown) => void
}

function openChannel(
  question: string,
  signal: AbortSignal,
  context: ChatContext | undefined,
): { channel: Channel; events: AsyncIterable<ChatEvent> } {
  const queue: Array<ChatEvent> = []
  let ended = false
  let failure: { error: unknown } | null = null
  let wake: (() => void) | null = null
  const notify = () => wake?.()

  signal.addEventListener('abort', () => {
    ended = true
    notify()
  })

  async function* events(): AsyncGenerator<ChatEvent> {
    for (;;) {
      const next = queue.shift()
      if (next) {
        yield next
        continue
      }
      if (failure) throw failure.error
      if (ended) return
      await new Promise<void>((resolve) => {
        wake = resolve
      })
      wake = null
    }
  }

  const channel: Channel = {
    question,
    context,
    signal,
    emit: (event) => {
      queue.push(event)
      notify()
    },
    end: () => {
      ended = true
      notify()
    },
    fail: (error) => {
      failure = { error }
      notify()
    },
  }

  return { channel, events: events() }
}

/** Creates a scripted transport. `latest()` is the channel of the most recent question. */
export function createScriptedTransport() {
  const channels: Array<Channel> = []

  const transport: ChatTransport = (question, signal, context) => {
    const { channel, events } = openChannel(question, signal, context)
    channels.push(channel)
    return events
  }

  return {
    transport,
    channels,
    latest(): Channel {
      const channel = channels.at(-1)
      if (!channel) throw new Error('No question has been sent yet')
      return channel
    },
  }
}

/** Splits a text into token events the way the mock backend does, one word at a time. */
export function tokensFor(text: string): Array<ChatEvent> {
  return (text.match(/\S+\s*/g) ?? []).map((value) => ({ type: 'token', value }))
}
