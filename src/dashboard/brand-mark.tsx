/**
 * BrandMark: the product mark in the top bar. It links to the portfolio, the top of the drill
 * path, so it doubles as "go home".
 */
import { DrillLink } from './drill-link'
import type { DrillActions } from './drill'

export interface BrandMarkProps {
  actions: DrillActions
}

/** The "Market Ops" mark, linking back to the portfolio. */
export function BrandMark({ actions }: BrandMarkProps) {
  return (
    <DrillLink
      scope={{ level: 'portfolio' }}
      actions={actions}
      className="flex items-center gap-2.5 text-ink hover:text-ink"
    >
      <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true">
        <rect width="26" height="26" rx="6" className="fill-ink" />
        <path d="M7 18V11M11 18V8M15 18v-5M19 18V9" stroke="white" strokeWidth="2" strokeLinecap="round" />
      </svg>
      <span className="font-display text-base font-semibold">Market Ops</span>
    </DrillLink>
  )
}
