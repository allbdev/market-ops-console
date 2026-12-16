/**
 * Badge: a small rounded label (shadcn/ui's badge, styled with the design tokens).
 *
 * Variants: `neutral` (a context chip such as "Germany, Mar 2026"), and one per status and
 * confidence tone. A badge never relies on colour alone: callers put an icon or shape and a
 * word inside it.
 */
import { cva } from 'class-variance-authority'
import type { VariantProps } from 'class-variance-authority'
import type { ComponentProps } from 'react'
import { cn } from '#/lib/utils'

const badgeVariants = cva(
  'inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs whitespace-nowrap [&>svg]:shrink-0',
  {
    variants: {
      variant: {
        neutral: 'border border-line bg-surface-subtle text-ink-secondary',
        positive: 'bg-status-on-soft font-semibold text-status-on',
        caution: 'bg-status-risk-soft font-semibold text-status-risk-ink',
        negative: 'bg-status-off-soft font-semibold text-status-off',
        quiet: 'bg-ground font-semibold text-ink-secondary',
      },
    },
    defaultVariants: { variant: 'neutral' },
  },
)

export type BadgeProps = ComponentProps<'span'> & VariantProps<typeof badgeVariants>

/** A small rounded label in one of the design system's tones. */
export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span data-slot="badge" className={cn(badgeVariants({ variant }), className)} {...props} />
}
