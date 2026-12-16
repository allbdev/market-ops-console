/**
 * Shows a market's status as a shape, a word and a colour together.
 *
 * Colour is never the only signal (WCAG 1.4.1): on track is a circle, at risk a triangle and
 * off track a square, and the word is always printed. The shape is decorative for screen
 * readers because the word already says the same thing.
 */
import type { MarketStatus } from '#/contract/market-status'
import { cn } from '#/lib/utils'

interface StatusStyle {
  label: string
  /** SVG path drawn in a 12x12 box centred on 0,0. */
  shapePath: string
  textClass: string
  fillClass: string
}

/** One entry per status. Exported so legends and maps draw exactly the same shapes. */
export const STATUS_STYLES: Record<MarketStatus, StatusStyle> = {
  on_track: {
    label: 'On track',
    shapePath: 'M-4.5,0 a4.5,4.5 0 1,0 9,0 a4.5,4.5 0 1,0 -9,0',
    textClass: 'text-status-on',
    fillClass: 'fill-status-on',
  },
  at_risk: {
    label: 'At risk',
    shapePath: 'M0,-5 L5,4 L-5,4 Z',
    textClass: 'text-status-risk',
    fillClass: 'fill-status-risk',
  },
  off_track: {
    label: 'Off track',
    shapePath: 'M-4,-4 H4 V4 H-4 Z',
    textClass: 'text-status-off',
    fillClass: 'fill-status-off',
  },
}

/** The shape on its own, for legends, map markers and dense tables. Hidden from screen readers. */
export function StatusShape({ status, size = 12 }: { status: MarketStatus; size?: number }) {
  const style = STATUS_STYLES[status]
  return (
    <svg width={size} height={size} viewBox="-6 -6 12 12" aria-hidden="true" className="shrink-0">
      <path d={style.shapePath} className={style.fillClass} />
    </svg>
  )
}

export interface StatusBadgeProps {
  status: MarketStatus
  className?: string
}

/** Shape plus label, e.g. "▲ At risk". Use wherever a market's status is shown. */
export function StatusBadge({ status, className }: StatusBadgeProps) {
  const style = STATUS_STYLES[status]
  return (
    <span
      className={cn('inline-flex items-center gap-1.5 text-xs font-semibold', style.textClass, className)}
    >
      <StatusShape status={status} size={10} />
      {style.label}
    </span>
  )
}
