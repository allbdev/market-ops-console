/**
 * Command: a searchable list of actions (shadcn/ui's command on cmdk, styled with the design
 * tokens), the building block of the command palette.
 *
 * cmdk does the filtering and the keyboard work: typing filters the items, the arrow keys move
 * the highlight, Enter runs the highlighted item. Focus stays in the search field and the
 * highlighted option is exposed with `aria-activedescendant`, which is the combobox pattern
 * screen readers expect.
 */
import { Command as CommandPrimitive } from 'cmdk'
import { SearchIcon } from 'lucide-react'
import type { ComponentProps } from 'react'
import { cn } from '#/lib/utils'

/** The root: holds the search text and the highlight. Pass `label` to name it for screen readers. */
export function Command({ className, ...props }: ComponentProps<typeof CommandPrimitive>) {
  return (
    <CommandPrimitive
      data-slot="command"
      className={cn('flex w-full flex-col overflow-hidden bg-surface text-ink', className)}
      {...props}
    />
  )
}

/** The search field, with a magnifier icon. Give it an `aria-label` or a visible label. */
export function CommandInput({ className, ...props }: ComponentProps<typeof CommandPrimitive.Input>) {
  return (
    <div data-slot="command-input-wrapper" className="flex items-center gap-2 border-b border-line px-3">
      <SearchIcon aria-hidden="true" className="size-4 shrink-0 text-ink-muted" />
      <CommandPrimitive.Input
        data-slot="command-input"
        className={cn(
          'h-11 w-full bg-transparent text-sm text-ink outline-none placeholder:text-ink-muted',
          className,
        )}
        {...props}
      />
    </div>
  )
}

/** The scrolling list of groups and items. */
export function CommandList({ className, ...props }: ComponentProps<typeof CommandPrimitive.List>) {
  return (
    <CommandPrimitive.List
      data-slot="command-list"
      className={cn('max-h-[360px] scroll-py-1 overflow-x-hidden overflow-y-auto p-1', className)}
      {...props}
    />
  )
}

/**
 * Shown when nothing matches the search. Put it outside `CommandList`: the list is a listbox,
 * which may only contain options, so the message inside it fails the accessibility check.
 */
export function CommandEmpty({ className, ...props }: ComponentProps<typeof CommandPrimitive.Empty>) {
  return (
    <CommandPrimitive.Empty
      data-slot="command-empty"
      className={cn('px-3 py-6 text-center text-sm text-ink-secondary', className)}
      {...props}
    />
  )
}

/** A titled group of items, e.g. "Markets". The heading is read as the group's name. */
export function CommandGroup({ className, ...props }: ComponentProps<typeof CommandPrimitive.Group>) {
  return (
    <CommandPrimitive.Group
      data-slot="command-group"
      className={cn(
        'p-1 [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:font-semibold [&_[cmdk-group-heading]]:text-ink-secondary',
        className,
      )}
      {...props}
    />
  )
}

/**
 * One option. `onSelect` runs on click or Enter. `keywords` add words that match the search
 * without being shown (an ISO code, a parent region).
 */
export function CommandItem({ className, ...props }: ComponentProps<typeof CommandPrimitive.Item>) {
  return (
    <CommandPrimitive.Item
      data-slot="command-item"
      className={cn(
        'flex cursor-default items-center gap-2 rounded-md px-2 py-2 text-sm text-ink outline-none select-none',
        'data-[selected=true]:bg-action-soft data-[selected=true]:text-ink',
        'data-[disabled=true]:pointer-events-none data-[disabled=true]:opacity-50',
        '[&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-ink-muted',
        className,
      )}
      {...props}
    />
  )
}

/** Secondary text at the right edge of an item, such as a market's region. */
export function CommandHint({ className, ...props }: ComponentProps<'span'>) {
  return (
    <span data-slot="command-hint" className={cn('ml-auto text-xs text-ink-muted', className)} {...props} />
  )
}
