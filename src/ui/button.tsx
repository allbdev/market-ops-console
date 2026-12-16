/**
 * Button: the one button of the app, from shadcn/ui, styled with the design tokens.
 *
 * Variants map to the design canvas: `primary` (blue action), `outline` (secondary action on a
 * white surface), `ghost` (quiet action inside a card), `link` (text action, such as "View as
 * table"). `asChild` renders the styles on a child element instead, e.g. a link that should look
 * like a button. Focus is always visible (a 3px ring in the action colour).
 */
import { cva } from 'class-variance-authority'
import type { VariantProps } from 'class-variance-authority'
import { Slot } from 'radix-ui'
import type { ComponentProps } from 'react'
import { cn } from '#/lib/utils'

const buttonVariants = cva(
  'inline-flex shrink-0 items-center justify-center gap-1.5 rounded-md font-semibold whitespace-nowrap transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        primary: 'bg-action text-white hover:bg-action-hover',
        outline: 'border border-line-strong bg-surface text-ink hover:bg-surface-subtle',
        ghost: 'text-ink-secondary hover:bg-surface-subtle hover:text-ink',
        link: 'font-medium text-action hover:text-action-hover hover:underline',
      },
      size: {
        sm: 'h-8 px-3 text-xs',
        md: 'h-9 px-3.5 text-sm',
        lg: 'h-11 px-4 text-sm',
        /** For `link`: no box, the text is the target. */
        inline: 'h-auto px-1 py-1 text-xs',
      },
    },
    defaultVariants: { variant: 'primary', size: 'md' },
  },
)

export type ButtonProps = ComponentProps<'button'> &
  VariantProps<typeof buttonVariants> & {
    /** Render the styles on the single child element instead of a `<button>`. */
    asChild?: boolean
  }

/** A button in one of the design system's variants. Defaults to `type="button"`. */
export function Button({
  className,
  variant,
  size,
  asChild = false,
  type = 'button',
  ...props
}: ButtonProps) {
  const Component = asChild ? Slot.Root : 'button'
  return (
    <Component
      data-slot="button"
      type={asChild ? undefined : type}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  )
}
