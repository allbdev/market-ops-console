/**
 * Dialog: a modal window (shadcn/ui's dialog on Radix, styled with the design tokens).
 *
 * Radix does the accessibility work: focus moves into the dialog and is trapped there, Esc and
 * a click on the backdrop close it, focus returns to whatever opened it, and the rest of the
 * page is hidden from screen readers while it is open. Every dialog needs a `DialogTitle`, even
 * a visually hidden one, so it has a name.
 */
import { XIcon } from 'lucide-react'
import { Dialog as DialogPrimitive } from 'radix-ui'
import type { ComponentProps } from 'react'
import { cn } from '#/lib/utils'

/** The dialog's state holder: `open` and `onOpenChange`, or uncontrolled with a `DialogTrigger`. */
export function Dialog(props: ComponentProps<typeof DialogPrimitive.Root>) {
  return <DialogPrimitive.Root data-slot="dialog" {...props} />
}

/** A button that opens the dialog. Use `asChild` to make an existing `Button` the trigger. */
export function DialogTrigger(props: ComponentProps<typeof DialogPrimitive.Trigger>) {
  return <DialogPrimitive.Trigger data-slot="dialog-trigger" {...props} />
}

export interface DialogContentProps extends ComponentProps<typeof DialogPrimitive.Content> {
  /** Shows a close (×) button in the top-right corner. Off for dialogs that close on Esc only. */
  showCloseButton?: boolean
}

/** The dialog window over a dimmed backdrop, centred, with a close button by default. */
export function DialogContent({ className, children, showCloseButton = true, ...props }: DialogContentProps) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay
        data-slot="dialog-overlay"
        className="fixed inset-0 z-50 bg-ink/40 data-[state=open]:animate-in data-[state=open]:fade-in-0 motion-reduce:animate-none"
      />
      <DialogPrimitive.Content
        data-slot="dialog-content"
        className={cn(
          'fixed top-[15%] left-1/2 z-50 flex w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 flex-col gap-4 rounded-xl border border-line bg-surface p-5 text-ink shadow-lg outline-none',
          'data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 motion-reduce:animate-none',
          className,
        )}
        {...props}
      >
        {children}
        {showCloseButton ? (
          <DialogPrimitive.Close className="absolute top-3 right-3 rounded-md p-1 text-ink-muted outline-none hover:text-ink focus-visible:ring-2 focus-visible:ring-ring">
            <XIcon aria-hidden="true" className="size-4" />
            <span className="sr-only">Close</span>
          </DialogPrimitive.Close>
        ) : null}
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  )
}

/** The dialog's name. Required; wrap it in `sr-only` styling when the design shows no title. */
export function DialogTitle({ className, ...props }: ComponentProps<typeof DialogPrimitive.Title>) {
  return (
    <DialogPrimitive.Title
      data-slot="dialog-title"
      className={cn('text-base font-semibold text-ink', className)}
      {...props}
    />
  )
}

/** A sentence under the title, read by screen readers as the dialog's description. */
export function DialogDescription({
  className,
  ...props
}: ComponentProps<typeof DialogPrimitive.Description>) {
  return (
    <DialogPrimitive.Description
      data-slot="dialog-description"
      className={cn('text-[13px] text-ink-secondary', className)}
      {...props}
    />
  )
}
