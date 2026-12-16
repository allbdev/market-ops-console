/**
 * Label: names a form control (shadcn/ui's label on Radix). Clicking it focuses or toggles the
 * control it points at through `htmlFor`, which a plain `<span>` would not.
 */
import { Label as LabelPrimitive } from 'radix-ui'
import type { ComponentProps } from 'react'
import { cn } from '#/lib/utils'

/** A label for the control whose id is `htmlFor`. */
export function Label({ className, ...props }: ComponentProps<typeof LabelPrimitive.Root>) {
  return (
    <LabelPrimitive.Root
      data-slot="label"
      className={cn(
        'flex items-center gap-2 text-[13px] leading-none font-medium text-ink select-none',
        'peer-disabled:cursor-not-allowed peer-disabled:opacity-50',
        className,
      )}
      {...props}
    />
  )
}
