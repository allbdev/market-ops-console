/**
 * Input: a single-line text or number field (shadcn/ui's input, styled with the design tokens).
 *
 * An optional `suffix` (such as "%") is drawn inside the right edge of the field, so a
 * threshold reads as "95 %" without the unit being part of the value. The suffix is hidden from
 * screen readers: the field's label carries the unit instead. The invalid state comes from
 * `aria-invalid`, which the form sets together with the error message.
 */
import type { ComponentProps } from 'react'
import { cn } from '#/lib/utils'

export interface InputProps extends ComponentProps<'input'> {
  /** A short unit shown inside the right edge, e.g. "%". Decorative: put the unit in the label too. */
  suffix?: string
}

/** A text field. Pair it with a `Label` (`htmlFor`) or an `aria-label`. */
export function Input({ className, suffix, type = 'text', ...props }: InputProps) {
  const field = (
    <input
      data-slot="input"
      type={type}
      className={cn(
        'h-9 w-full min-w-0 rounded-lg border border-line-strong bg-surface px-2.5 text-[13px] text-ink outline-none',
        'placeholder:text-ink-muted focus-visible:ring-[3px] focus-visible:ring-ring/50',
        'disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-status-off',
        suffix !== undefined && 'pr-8',
        className,
      )}
      {...props}
    />
  )

  if (suffix === undefined) return field

  return (
    <span className="relative block">
      {field}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-[13px] text-ink-muted"
      >
        {suffix}
      </span>
    </span>
  )
}
