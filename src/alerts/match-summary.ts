/**
 * The sentence that says which markets a rule catches right now, e.g. "Matches 3 now:
 * Germany 92.2%, Italy 92.8%, United Kingdom 94.0%". Shared by the rule list and the form's
 * preview so both word it the same way. Pure: no React.
 */
import type { AlertMetric } from '#/contract/alert-rule'
import type { RuleMatch } from '#/domain/alerts'
import { formatPercent } from '#/domain/format'
import type { SupportedLocale } from '#/domain/format'

/**
 * Lists the matching markets with their values. Growth is signed (+2.0%, -9.7%), because its
 * sign is the point; attainment and share are not.
 */
export function matchSummary(
  matches: ReadonlyArray<RuleMatch>,
  metric: AlertMetric,
  locale: SupportedLocale,
): string {
  if (matches.length === 0) return 'Matches nothing now'
  const listed = matches
    .map(
      ({ market, value }) =>
        `${market.name} ${formatPercent(value, { locale, signed: metric === 'growth' })}`,
    )
    .join(', ')
  return `Matches ${matches.length} now: ${listed}`
}
