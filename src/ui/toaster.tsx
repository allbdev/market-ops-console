/**
 * Toaster: where short, temporary messages appear, such as "Couldn't save the rule" with a
 * Retry action. Built on sonner, which announces each toast through an aria-live region and
 * keeps the action button reachable by keyboard.
 *
 * It sits bottom-left because the assistant panel fills the right side of the console. Render
 * it once, in the app root; anywhere else, call `toast(...)`.
 */
import { Toaster as SonnerToaster } from 'sonner'

export { toast } from 'sonner'

/** The app's single toast region, styled with the design tokens. */
export function Toaster() {
  return (
    <SonnerToaster
      position="bottom-left"
      closeButton
      toastOptions={{
        unstyled: true,
        classNames: {
          toast:
            'flex w-[356px] items-start gap-3 rounded-xl border border-line bg-surface p-4 text-[13px] text-ink shadow-lg',
          title: 'font-semibold',
          description: 'text-ink-secondary',
          actionButton:
            'ml-auto shrink-0 rounded-md bg-action px-3 py-1.5 text-xs font-semibold text-white hover:bg-action-hover focus-visible:ring-[3px] focus-visible:ring-ring/50',
          closeButton:
            'rounded-full border border-line bg-surface text-ink-secondary hover:text-ink focus-visible:ring-[3px] focus-visible:ring-ring/50',
        },
      }}
    />
  )
}
