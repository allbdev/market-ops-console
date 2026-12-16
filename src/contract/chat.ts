/**
 * The assistant's streaming contract, as Zod schemas.
 *
 * This is the single source of truth for everything that crosses the wire between the chat
 * endpoint and the UI: the request body, each Server-Sent Event, and the canned fixtures the
 * mock endpoint streams. TypeScript types are inferred from the schemas, so the runtime check
 * and the compile-time type can never drift apart.
 *
 * Shape follows the starter pack's CONTRACT.md:
 *   data: {"type":"token","value":"Three "}
 *   data: {"type":"done","kind":"normal","citations":[...],"confidence":"high"}
 *   data: {"type":"error","message":"..."}
 */
import { z } from 'zod'
import { PeriodSchema } from './period'
import { ScopeSchema } from './scope'

/**
 * A pointer from an answer back to the data it used. Every field is optional because a
 * citation can point at any level of the hierarchy (a region, a market, a product in a market)
 * and at a period or not. The UI resolves these ids against `data.json`.
 */
export const CitationSchema = z.object({
  marketId: z.string().optional(),
  regionId: z.string().optional(),
  productId: z.string().optional(),
  period: PeriodSchema.optional(),
  label: z.string().optional(),
})
export type Citation = z.infer<typeof CitationSchema>

/** How sure the assistant is. Shown to the user as an icon plus a word, never colour alone. */
export const ConfidenceSchema = z.enum(['high', 'medium', 'low'])
export type Confidence = z.infer<typeof ConfidenceSchema>

/**
 * What kind of answer this is. `abstain` means the data can't answer the question and the
 * assistant says so instead of inventing an answer; the UI renders it in its own neutral style.
 */
export const AnswerKindSchema = z.enum(['normal', 'low_confidence', 'abstain', 'error'])
export type AnswerKind = z.infer<typeof AnswerKindSchema>

/** One Server-Sent Event from `POST /api/chat`. Discriminated on `type`. */
export const ChatEventSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('token'),
    /** One chunk of the answer, trailing whitespace included: concatenating every value rebuilds the text. */
    value: z.string(),
  }),
  z.object({
    type: z.literal('done'),
    kind: AnswerKindSchema,
    citations: z.array(CitationSchema),
    confidence: ConfidenceSchema,
  }),
  z.object({
    type: z.literal('error'),
    message: z.string(),
  }),
])
export type ChatEvent = z.infer<typeof ChatEventSchema>

/**
 * What the dashboard was showing when the question was asked. Sent with every question, so the
 * assistant can answer "how is this market doing?" about the view on screen.
 */
export const ChatContextSchema = z.object({
  scope: ScopeSchema,
  period: PeriodSchema,
})
export type ChatContext = z.infer<typeof ChatContextSchema>

/** Body of `POST /api/chat`. `context` is optional so a bare question still works. */
export const ChatRequestSchema = z.object({
  question: z.string().trim().min(1, 'Ask a question').max(2000, 'Keep the question under 2000 characters'),
  context: ChatContextSchema.optional(),
})
export type ChatRequest = z.infer<typeof ChatRequestSchema>

/** One canned question-to-answer pair used by the mock assistant. */
export const FixtureSchema = z.object({
  id: z.string(),
  /** Matched as case-insensitive substrings of the question; the first fixture that matches wins. */
  keywords: z.array(z.string()).optional(),
  kind: AnswerKindSchema,
  answer: z.object({
    text: z.string(),
    citations: z.array(CitationSchema),
    confidence: ConfidenceSchema,
  }),
  /** Only on the error fixture: the message the error event carries. */
  error: z.string().optional(),
})
export type Fixture = z.infer<typeof FixtureSchema>

/** The whole `fixtures.json` file: a fallback answer plus the ordered list of fixtures. */
export const FixturesFileSchema = z.object({
  default: FixtureSchema,
  fixtures: z.array(FixtureSchema),
})
export type FixturesFile = z.infer<typeof FixturesFileSchema>
