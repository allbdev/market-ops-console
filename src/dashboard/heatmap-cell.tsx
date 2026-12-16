/**
 * HeatmapCell: one market in one month of the growth heat map, as a table cell holding a
 * button. The cell carries the colour; the button carries the number, the full spoken label
 * and the keyboard handling the grid passes in (roving tabindex, see `growth-heatmap.tsx`).
 */
import type { KeyboardEvent, Ref } from 'react'
import { cn } from '#/lib/utils'
import { Button } from '#/ui/button'
import { TableCell } from '#/ui/table'
import { cellTone } from './heatmap-grid'

export interface HeatmapCellProps {
  /** Growth against the same month a year earlier, in percent; `null` without a base. */
  growthPct: number | null
  /** The short number printed in the cell, e.g. "-31%". */
  text: string
  /** What a screen reader says, e.g. "Germany, March 2026: -31.0% versus a year earlier". */
  label: string
  /** 0 for the one cell in the grid that Tab reaches, -1 for the rest. */
  tabIndex: 0 | -1
  /** The market and month the dashboard shows: outlined, and `aria-current`. */
  isCurrent: boolean
  onActivate: () => void
  onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => void
  onFocus: () => void
  ref?: Ref<HTMLButtonElement>
}

/** A coloured heat map cell; activating it shows that market and month on the dashboard. */
export function HeatmapCell({
  growthPct,
  text,
  label,
  tabIndex,
  isCurrent,
  onActivate,
  onKeyDown,
  onFocus,
  ref,
}: HeatmapCellProps) {
  const tone = cellTone(growthPct)
  return (
    <TableCell className={cn('border-2 border-surface p-0', tone.backgroundClass, tone.textClass)}>
      <Button
        ref={ref}
        variant="ghost"
        size="sm"
        tabIndex={tabIndex}
        aria-label={label}
        aria-current={isCurrent ? 'true' : undefined}
        onClick={onActivate}
        onKeyDown={onKeyDown}
        onFocus={onFocus}
        className={cn(
          'relative h-7 w-full min-w-7 rounded-none px-0 text-[11px] font-medium tabular',
          'bg-transparent text-inherit hover:bg-transparent hover:text-inherit hover:underline',
          // The focus outline sits just outside the cell, over the white gap, so it shows on every band.
          'focus-visible:z-10 focus-visible:ring-0 focus-visible:outline-3 focus-visible:outline-offset-1 focus-visible:outline-action',
          isCurrent && 'ring-2 ring-ink ring-inset',
        )}
      >
        {text}
      </Button>
    </TableCell>
  )
}
