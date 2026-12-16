/**
 * The reporting period: one calendar month, written `YYYY-MM`.
 *
 * Shared by the dataset, the chat citations and the URL, so it lives in its own module.
 * Because the format is zero-padded, periods sort correctly as plain strings.
 */
import { z } from 'zod'

/** A `YYYY-MM` period string, e.g. `2026-03`. */
export const PeriodSchema = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'Expected a YYYY-MM period')
export type Period = z.infer<typeof PeriodSchema>
