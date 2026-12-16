/**
 * RadioGroup: pick one of a few options shown side by side (shadcn/ui on Radix).
 *
 * Radix gives the group one Tab stop, arrow keys between options and the radio semantics.
 * Each `RadioGroupItem` is only the circle: pair it with a `Label` (`htmlFor` the item's `id`)
 * so the option has a visible, clickable name.
 */
import { RadioGroup as RadioGroupPrimitive } from 'radix-ui'
import type { ComponentProps } from 'react'
import { cn } from '#/lib/utils'

/** A group of radio options. Name it with `aria-label` or `aria-labelledby`. */
export function RadioGroup({ className, ...props }: ComponentProps<typeof RadioGroupPrimitive.Root>) {
  return (
    <RadioGroupPrimitive.Root data-slot="radio-group" className={cn('grid gap-2.5', className)} {...props} />
  )
}

/** One option: a circle that fills with an action-coloured dot when chosen. */
export function RadioGroupItem({ className, ...props }: ComponentProps<typeof RadioGroupPrimitive.Item>) {
  return (
    <RadioGroupPrimitive.Item
      data-slot="radio-group-item"
      className={cn(
        'peer size-4 shrink-0 rounded-full border border-line-strong bg-surface outline-none',
        'focus-visible:ring-[3px] focus-visible:ring-ring/50 data-[state=checked]:border-action',
        'disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-status-off',
        className,
      )}
      {...props}
    >
      <RadioGroupPrimitive.Indicator
        data-slot="radio-group-indicator"
        className="flex items-center justify-center"
      >
        <span className="size-2 rounded-full bg-action" />
      </RadioGroupPrimitive.Indicator>
    </RadioGroupPrimitive.Item>
  )
}
