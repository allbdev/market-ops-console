/**
 * Shows a market's status as a shape, a word and a colour together.
 *
 * Colour is never the only signal (WCAG 1.4.1): the shape (see `StatusShape`) and the word are
 * always printed. The shape is hidden from screen readers because the word says the same.
 */
import type { MarketStatus } from '#/contract/market-status'
import { cn } from '#/lib/utils'
import { STATUS_STYLES, StatusShape } from './status-shape'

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
