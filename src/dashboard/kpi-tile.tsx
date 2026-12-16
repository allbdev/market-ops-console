/**
 * KpiTile: one headline number, as a term and its descriptions inside the `KpiTiles` `<dl>`.
 * A plain bordered panel rather than a `Card`: a `<dl>` may only hold `<div>`, `<dt>` and
 * `<dd>`, so a sectioning element can't sit here.
 */
import type { ReactNode } from 'react'
import { cn } from '#/lib/utils'

/** How the detail line reads: green-blue above zero, red below, plain otherwise. */
export type KpiTone = 'positive' | 'negative' | 'neutral'

const TONE_CLASSES: Record<KpiTone, string> = {
  positive: 'text-source font-medium',
  negative: 'text-status-off font-medium',
  neutral: 'text-ink-secondary',
}

/** The tone of a change: positive above zero, negative below. The sign is always printed too. */
export function toneOf(value: number | null): KpiTone {
  if (value === null || value === 0) return 'neutral'
  return value > 0 ? 'positive' : 'negative'
}

export interface KpiTileProps {
  label: string
  value: ReactNode
  /** A line of context under the value, e.g. "+7.3% vs May 2025". */
  detail?: ReactNode
  detailTone?: KpiTone
}

/** One headline number: a label, the value, and a line of context under it. Must sit in a `<dl>`. */
export function KpiTile({ label, value, detail, detailTone = 'neutral' }: KpiTileProps) {
  return (
    <div className="flex flex-col gap-1.5 rounded-xl border border-line bg-surface p-4">
      <dt className="text-xs font-semibold text-ink-muted">{label}</dt>
      <dd className="font-display text-[30px] leading-tight font-semibold tabular">{value}</dd>
      {detail ? <dd className={cn('text-[13px] tabular', TONE_CLASSES[detailTone])}>{detail}</dd> : null}
    </div>
  )
}
