/**
 * TrendLegend: the key to the revenue chart's three lines, drawn with the same weight and dash
 * pattern as the lines, so they are told apart without colour. Hidden from screen readers: the
 * chart's summary and its table name the series in words.
 */

/** The legend for actual, forecast and prior-year lines. */
export function TrendLegend() {
  return (
    <div
      className="flex flex-wrap items-center gap-4 text-xs text-ink-secondary"
      aria-hidden="true"
      data-testid="trend-legend"
    >
      <span className="flex items-center gap-1.5">
        <span className="h-[3px] w-[18px] rounded-sm bg-action" />
        Actual
      </span>
      <span className="flex items-center gap-1.5">
        <svg width="18" height="4">
          <path d="M0 2h18" stroke="var(--ink)" strokeWidth="2" strokeDasharray="5 3" />
        </svg>
        Forecast
      </span>
      <span className="flex items-center gap-1.5">
        <svg width="18" height="4">
          <path
            d="M0 2h18"
            stroke="var(--ink-muted)"
            strokeWidth="2"
            strokeDasharray="1.5 3"
            strokeLinecap="round"
          />
        </svg>
        Prior year
      </span>
    </div>
  )
}
