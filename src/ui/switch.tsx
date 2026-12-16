/**
 * Switch: an on/off setting that applies straight away (shadcn/ui on Radix), such as the
 * alerts page's "make the next save fail" demo switch. Radix gives it the switch role and its
 * checked state; Space toggles it. Pair it with a `Label` (`htmlFor` the switch's `id`).
 */
import { Switch as SwitchPrimitive } from 'radix-ui'
import type { ComponentProps } from 'react'
import { cn } from '#/lib/utils'

/** A toggle switch: grey track when off, action blue when on. */
export function Switch({ className, ...props }: ComponentProps<typeof SwitchPrimitive.Root>) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      className={cn(
        'peer inline-flex h-5 w-9 shrink-0 items-center rounded-full bg-line-strong p-0.5 outline-none transition-colors',
        'focus-visible:ring-[3px] focus-visible:ring-ring/50 data-[state=checked]:bg-action',
        'disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none',
        className,
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className="pointer-events-none block size-4 rounded-full bg-surface shadow-sm transition-transform data-[state=checked]:translate-x-4 motion-reduce:transition-none"
      />
    </SwitchPrimitive.Root>
  )
}
