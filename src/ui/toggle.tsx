/**
 * Toggle styles, shared by `ToggleGroup` items (shadcn/ui on Radix).
 *
 * Two looks from the design canvas:
 *  - `segmented`: joined buttons with a border; the chosen one is dark (map metric switch).
 *  - `pill`: buttons on a grey track; the chosen one is a raised white pill (view mode).
 * The chosen state comes from Radix (`data-state="on"`), which also sets the ARIA state.
 */
import { cva } from 'class-variance-authority'

export const toggleVariants = cva(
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
