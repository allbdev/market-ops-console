/**
 * ToggleGroup: pick exactly one of a few options (shadcn/ui on Radix).
 *
 * Always single-choice here, and a choice can't be cleared: clicking the chosen option again
 * does nothing, because the view always needs a mode and a map metric. Radix gives the group
 * arrow-key navigation (one Tab stop for the whole group) and announces each option's state.
 */
import { ToggleGroup as ToggleGroupPrimitive } from 'radix-ui'
import { createContext, useContext } from 'react'
import type { ComponentProps } from 'react'
import type { VariantProps } from 'class-variance-authority'
import { cn } from '#/lib/utils'
import { cva } from 'class-variance-authority'

/**
 * Two looks from the design canvas:
 *  - `segmented`: joined buttons with a border; the chosen one is dark (map metric switch).
 *  - `pill`: buttons on a grey track; the chosen one is a raised white pill (view mode).
 * The chosen state comes from Radix (`data-state="on"`), which also sets the ARIA state.
 */
const toggleVariants = cva(
  'inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors outline-none focus-visible:z-10 focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        segmented:
          'border-l border-line-strong bg-surface px-2.5 py-1.5 text-xs text-ink-secondary first:border-l-0 hover:bg-surface-subtle data-[state=on]:bg-ink data-[state=on]:text-white',
        pill: 'rounded-[7px] px-3.5 py-1.5 text-[13px] text-ink-secondary hover:text-ink data-[state=on]:bg-surface data-[state=on]:font-semibold data-[state=on]:text-ink data-[state=on]:shadow-sm',
      },
    },
    defaultVariants: { variant: 'segmented' },
  },
)

type ToggleVariant = NonNullable<VariantProps<typeof toggleVariants>['variant']>

const VariantContext = createContext<ToggleVariant>('segmented')

const GROUP_CLASSES: Record<ToggleVariant, string> = {
  segmented: 'overflow-hidden rounded-lg border border-line-strong',
  pill: 'rounded-[9px] bg-ground p-[3px]',
}

export interface ToggleGroupProps<TValue extends string> extends Omit<
  ComponentProps<typeof ToggleGroupPrimitive.Root>,
  'type' | 'value' | 'defaultValue' | 'onValueChange'
> {
  /** The chosen option. */
  value: TValue
  /** Called with the newly chosen option; never with an empty value. */
  onValueChange: (value: TValue) => void
  /** Every option the group offers, to validate what Radix reports. */
  options: ReadonlyArray<TValue>
  /** Names the group for screen readers, e.g. "View mode". */
  'aria-label': string
  variant?: ToggleVariant
}

/** A single-choice group of toggles that always has one option chosen. */
export function ToggleGroup<TValue extends string>({
  value,
  onValueChange,
  options,
  variant = 'segmented',
  className,
  children,
  ...props
}: ToggleGroupProps<TValue>) {
  return (
    <ToggleGroupPrimitive.Root
      data-slot="toggle-group"
      type="single"
      value={value}
      onValueChange={(next: string) => {
        const chosen = options.find((option) => option === next)
        if (chosen !== undefined) onValueChange(chosen)
      }}
      className={cn('flex w-fit items-center', GROUP_CLASSES[variant], className)}
      {...props}
    >
      <VariantContext.Provider value={variant}>{children}</VariantContext.Provider>
    </ToggleGroupPrimitive.Root>
  )
}

/** One option of a `ToggleGroup`. Takes its look from the group. */
export function ToggleGroupItem({ className, ...props }: ComponentProps<typeof ToggleGroupPrimitive.Item>) {
  const variant = useContext(VariantContext)
  return (
    <ToggleGroupPrimitive.Item
      data-slot="toggle-group-item"
      className={cn(toggleVariants({ variant }), className)}
      {...props}
    />
  )
}
