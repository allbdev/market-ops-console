/**
 * Table: the data table parts (shadcn/ui's table, restyled to the design canvas: a subtle grey
 * header row, hairline row dividers, tabular figures in numeric cells).
 *
 * Accessibility comes from using the real elements: `TableCaption` names the table (visually
 * hidden by default, since a card title usually says the same), `TableHead` is a `<th>` with a
 * scope, and the first cell of a row can be a row header (`TableRowHead`).
 */
import type { ComponentProps } from 'react'
import { cn } from '#/lib/utils'

/** The table, inside a container that scrolls sideways when the table is wider than its card. */
export function Table({ className, ...props }: ComponentProps<'table'>) {
  return (
    <div data-slot="table-container" className="relative w-full overflow-x-auto">
      <table data-slot="table" className={cn('w-full text-sm', className)} {...props} />
    </div>
  )
}

/** The table's name. Hidden visually unless `visible` is set; always read by screen readers. */
export function TableCaption({
  className,
  visible = false,
  ...props
}: ComponentProps<'caption'> & { visible?: boolean }) {
  return (
    <caption
      data-slot="table-caption"
      className={cn(visible ? 'mb-2 text-left text-xs text-ink-muted' : 'sr-only', className)}
      {...props}
    />
  )
}

/** The header row group: grey background, small muted labels. */
export function TableHeader({ className, ...props }: ComponentProps<'thead'>) {
  return (
    <thead
      data-slot="table-header"
      className={cn('bg-surface-subtle text-xs text-ink-muted', className)}
      {...props}
    />
  )
}

/** The body row group. */
export function TableBody(props: ComponentProps<'tbody'>) {
  return <tbody data-slot="table-body" {...props} />
}

/** A row, with a hairline divider above every row but the first. */
export function TableRow({ className, ...props }: ComponentProps<'tr'>) {
  return (
    <tr data-slot="table-row" className={cn('border-t border-line first:border-t-0', className)} {...props} />
  )
}

/** A column header. `align="end"` for numeric columns. */
export function TableHead({
  className,
  align = 'start',
  ...props
}: Omit<ComponentProps<'th'>, 'align'> & { align?: 'start' | 'end' }) {
  return (
    <th
      data-slot="table-head"
      scope="col"
      className={cn('px-3 py-2 font-semibold', align === 'end' ? 'text-right' : 'text-left', className)}
      {...props}
    />
  )
}

/** The first cell of a row, naming the row for screen readers. */
export function TableRowHead({ className, ...props }: ComponentProps<'th'>) {
  return (
    <th
      data-slot="table-row-head"
      scope="row"
      className={cn('px-3 py-2 text-left font-medium', className)}
      {...props}
    />
  )
}

/** A data cell. `numeric` right-aligns it with tabular figures. */
export function TableCell({
  className,
  numeric = false,
  ...props
}: ComponentProps<'td'> & { numeric?: boolean }) {
  return (
    <td
      data-slot="table-cell"
      className={cn('px-3 py-2', numeric && 'text-right tabular', className)}
      {...props}
    />
  )
}
