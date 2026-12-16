/**
 * SkipLink: the first stop when tabbing into a page, which jumps past the top bar to the main
 * content. Hidden until it has keyboard focus, so mouse users never see it.
 */
import type { MouseEvent } from 'react'

export interface SkipLinkProps {
  /** The `id` of the element to jump to, usually the page's `<main>`. It needs `tabIndex={-1}`. */
  targetId: string
  /** Defaults to "Skip to main content". */
  children?: string
}

/**
 * A same-page link to `#targetId` that also moves keyboard focus there. Browsers scroll to an
 * anchor without always moving focus to it, so the next Tab would start from the top again;
 * focusing the target directly makes the skip stick.
 */
export function SkipLink({ targetId, children = 'Skip to main content' }: SkipLinkProps) {
  function focusTarget(event: MouseEvent<HTMLAnchorElement>) {
    const target = document.getElementById(targetId)
    if (!target) return
    event.preventDefault()
    target.focus()
  }

  return (
    <a
      href={`#${targetId}`}
      onClick={focusTarget}
      className="sr-only z-50 rounded-lg bg-action text-sm font-medium text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:px-3 focus:py-2 hover:text-white"
    >
      {children}
    </a>
  )
}
