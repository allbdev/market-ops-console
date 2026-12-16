/**
 * Skeleton: a grey placeholder the size of the content that is loading (shadcn/ui's skeleton).
 * It pulses unless the user prefers reduced motion, and announces the loading state once.
 */
import type { ComponentProps } from 'react'
import { cn } from '#/lib/utils'

export interface SkeletonProps extends ComponentProps<'div'> {
  /** What is loading, read to screen readers, e.g. "Loading revenue chart". */
  label: string
}

/** A placeholder block with a screen-reader status message. */
export function Skeleton({ label, className, ...props }: SkeletonProps) {
  return (
    <div
      data-slot="skeleton"
      role="status"
      className={cn('animate-pulse rounded-lg bg-surface-subtle motion-reduce:animate-none', className)}
      {...props}
    >
      <span className="sr-only">{label}</span>
    </div>
  )
}
