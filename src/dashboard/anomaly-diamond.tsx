/**
 * AnomalyDiamond: the small red diamond that marks an anomaly, in the trend chart's notes and
 * legend. Decorative: the written note next to it carries the meaning.
 */

/** A 10px red diamond, hidden from screen readers. */
export function AnomalyDiamond() {
  return (
    <svg width="10" height="10" viewBox="-6 -6 12 12" aria-hidden="true" data-testid="anomaly-diamond">
      <path d="M0,-5 L5,0 L0,5 L-5,0 Z" className="fill-status-off" />
    </svg>
  )
}
