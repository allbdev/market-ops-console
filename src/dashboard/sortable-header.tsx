/**
 * SortableHeader: a column header that sorts the table when clicked.
 *
 * The header cell carries `aria-sort`, so screen readers announce the current order, and the
 * label is a real button inside it, so it is reachable with Tab and works with Enter and Space.
 * The arrow icon repeats the direction visually; it is hidden from screen readers because
 * `aria-sort` already says it.
 */
import { ArrowDownIcon, ArrowUpDownIcon, ArrowUpIcon } from 'lucide-react'
import { Button } from '#/ui/button'
import { TableHead } from '#/ui/table'
import { cn } from '#/lib/utils'

export type SortDirection = 'ascending' | 'descending' | 'none'

export interface SortableHeaderProps {
  label: string
  direction: SortDirection
  onSort: () => void
  /** `end` right-aligns the header, for numeric columns. */
  align?: 'start' | 'end'
}

const ICONS = { ascending: ArrowUpIcon, descending: ArrowDownIcon, none: ArrowUpDownIcon }

/** A `<th>` with `aria-sort` and a button that changes the sort. */
export function SortableHeader({ label, direction, onSort, align = 'start' }: SortableHeaderProps) {
  const Icon = ICONS[direction]
  return (
    <TableHead align={align} aria-sort={direction} className="px-1.5">
      <Button
        variant="ghost"
        size="inline"
        onClick={onSort}
        className={cn(
          'gap-1 font-semibold whitespace-nowrap text-ink-muted hover:text-ink',
          align === 'end' && 'flex-row-reverse',
          direction !== 'none' && 'text-ink',
        )}
      >
        {label}
        <Icon aria-hidden="true" className={cn('size-3.5', direction === 'none' && 'opacity-50')} />
      </Button>
    </TableHead>
  )
}
