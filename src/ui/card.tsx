/**
 * Card: the white panel every dashboard section sits in (shadcn/ui's card, restyled to the
 * design canvas: 12px radius, a hairline border, 16px padding, no shadow).
 *
 * `Card` is a `<section>` named by its `CardTitle`, so each card is a landmark a screen-reader
 * user can jump to. `CardHeader` puts the title and any actions on one row.
 */
import { createContext, useContext, useId } from 'react'
import type { ComponentProps } from 'react'
import { cn } from '#/lib/utils'

const TitleIdContext = createContext<string | undefined>(undefined)

/** A titled section panel. Its accessible name is the `CardTitle` inside it. */
export function Card({ className, children, ...props }: ComponentProps<'section'>) {
  const titleId = useId()
  return (
    <section
      data-slot="card"
      aria-labelledby={titleId}
      className={cn('flex min-w-0 flex-col gap-3 rounded-xl border border-line bg-surface p-4', className)}
      {...props}
    >
      <TitleIdContext.Provider value={titleId}>{children}</TitleIdContext.Provider>
    </section>
  )
}

/** The card's top row: the title on the left, actions on the right, wrapping when narrow. */
export function CardHeader({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot="card-header"
      className={cn('flex flex-wrap items-center justify-between gap-2.5', className)}
      {...props}
    />
  )
}

/** The card's heading (an `h2`), which also names the card. */
export function CardTitle({ className, children, ...props }: ComponentProps<'h2'>) {
  const titleId = useContext(TitleIdContext)
  return (
    <h2 id={titleId} data-slot="card-title" className={cn('text-[15px] font-semibold', className)} {...props}>
      {children}
    </h2>
  )
}

/** Controls next to the title, e.g. a toggle group or "View as table". */
export function CardActions({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div data-slot="card-actions" className={cn('flex flex-wrap items-center gap-2', className)} {...props} />
  )
}

/** A small note at the bottom of the card: how to use it, or a caveat about the data. */
export function CardFootnote({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="card-footnote" className={cn('text-xs text-ink-muted', className)} {...props} />
}
