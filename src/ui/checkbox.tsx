/**
 * Checkbox: one independent yes/no choice, for picking several items from a list such as the
 * markets an alert rule watches (shadcn/ui's checkbox on Radix). Radix gives it the checkbox
 * role and state, and Space toggles it. Pair it with a `Label` (`htmlFor` the checkbox's `id`).
 */
import { CheckIcon } from 'lucide-react'
import { Checkbox as CheckboxPrimitive } from 'radix-ui'
import type { ComponentProps } from 'react'
import { cn } from '#/lib/utils'

/** A square box with a tick when checked. Controlled with `checked` and `onCheckedChange`. */
export function Checkbox({ className, ...props }: ComponentProps<typeof CheckboxPrimitive.Root>) {
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn(
        'peer size-4 shrink-0 rounded-[4px] border border-line-strong bg-surface outline-none',
        'focus-visible:ring-[3px] focus-visible:ring-ring/50',
        'data-[state=checked]:border-action data-[state=checked]:bg-action data-[state=checked]:text-white',
        'disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-status-off',
        className,
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator
        data-slot="checkbox-indicator"
        className="flex items-center justify-center"
      >
        <CheckIcon aria-hidden="true" className="size-3.5" strokeWidth={3} />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  )
}
