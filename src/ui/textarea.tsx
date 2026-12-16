/**
 * Textarea: a multi-line text input (shadcn/ui's textarea, styled with the design tokens).
 * It grows with its content up to a few lines, and shows the invalid state from `aria-invalid`.
 */
import type { ComponentProps } from 'react'
import { cn } from '#/lib/utils'

/** A multi-line text input. Pair it with a `<label>` (or `aria-label`). */
export function Textarea({ className, ...props }: ComponentProps<'textarea'>) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        'field-sizing-content max-h-40 min-h-[62px] w-full resize-none rounded-lg border border-line-strong bg-surface px-3 py-2 text-sm text-ink outline-none placeholder:text-ink-muted focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-invalid:border-status-off',
        className,
      )}
      {...props}
    />
  )
}
