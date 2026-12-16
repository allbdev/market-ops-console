/**
 * NativeSelect: a real `<select>` styled like the other controls (shadcn/ui's native select).
 *
 * Used instead of a custom dropdown on purpose: the browser's own picker works with every
 * screen reader, the keyboard and a phone's native wheel, with nothing to rebuild. The label is
 * part of the component so a select can't be rendered without one.
 */
import { ChevronDownIcon } from 'lucide-react'
import type { ComponentProps, ReactNode } from 'react'
import { cn } from '#/lib/utils'

export interface NativeSelectProps extends ComponentProps<'select'> {
  /** The visible label, placed before the select. */
  label: ReactNode
}

/** A labelled native select. Children are `<option>` elements (see `NativeSelectOption`). */
export function NativeSelect({ label, className, ...props }: NativeSelectProps) {
  return (
    <label className="flex items-center gap-1.5 text-xs text-ink-muted">
      {label}
      <span className="relative">
        <select
          data-slot="native-select"
          className={cn(
            'h-9 appearance-none rounded-lg border border-line-strong bg-surface py-0 pr-8 pl-2.5 text-[13px] text-ink outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:opacity-50',
            className,
          )}
          {...props}
        />
        <ChevronDownIcon
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2 text-ink-muted"
        />
      </span>
    </label>
  )
}

/** One option of a `NativeSelect`. */
export function NativeSelectOption(props: ComponentProps<'option'>) {
  return <option data-slot="native-select-option" {...props} />
}
