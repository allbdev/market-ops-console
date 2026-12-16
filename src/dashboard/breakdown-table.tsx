/**
 * The scope's children with their numbers: the regions of the portfolio, the markets of a
 * region, the products of a market. Each name drills one level down.
 *
 * This is the route down to products (the map stops at markets), and a plain, sortable-by-eye
 * table for anyone who wants exact figures. Not rendered for a product, which has no children.
 */
import type { Dataset } from '#/contract/dataset'
import type { Period } from '#/contract/period'
import { formatMoney, formatPercent } from '#/domain/format'
import type { SupportedLocale } from '#/domain/format'
import { breakdown } from '#/domain/kpis'
import { scopeKey, scopeName } from '#/domain/scope'
import type { Scope } from '#/domain/scope'
import { StatusBadge } from '#/ui/status-badge'
import { DrillLink } from './drill'
import type { DrillActions } from './drill'

export interface BreakdownTableProps {
  dataset: Dataset
  scope: Scope
  period: Period
  locale: SupportedLocale
  actions: DrillActions
}

function titleFor(dataset: Dataset, scope: Scope): string {
  switch (scope.level) {
    case 'portfolio':
      return 'Regions'
    case 'region':
      return `Markets in ${scopeName(dataset, scope)}`
    default:
      return `Products in ${scopeName(dataset, scope)}`
  }
}

/** A table of the scope's children, each one a drill link. */
export function BreakdownTable({ dataset, scope, period, locale, actions }: BreakdownTableProps) {
  if (scope.level === 'product') return null

  const rows = breakdown(dataset, scope, period)
  const scopeTotal = rows.reduce((sum, row) => sum + row.actual, 0)
  const currency = dataset.meta.currency
  const showStatus = scope.level === 'region'
  const title = titleFor(dataset, scope)
  const cell = 'px-3 py-2 text-right tabular'

  return (
    <section
      aria-labelledby="breakdown"
      className="flex min-w-0 flex-col gap-3 rounded-xl border border-line bg-surface p-4"
    >
      <h2 id="breakdown" className="text-[15px] font-semibold">
        {title}
      </h2>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <caption className="sr-only">{title}, revenue and performance. Select a name to drill in.</caption>
          <thead className="bg-surface-subtle text-xs text-ink-muted">
            <tr>
              <th scope="col" className="px-3 py-2 text-left font-semibold">
                Name
              </th>
              <th scope="col" className="px-3 py-2 text-right font-semibold">
                Revenue
              </th>
              <th scope="col" className="px-3 py-2 text-right font-semibold">
                Share of total
              </th>
              <th scope="col" className="px-3 py-2 text-right font-semibold">
                Growth YoY
              </th>
              <th scope="col" className="px-3 py-2 text-right font-semibold">
                Attainment
              </th>
              {showStatus ? (
                <th scope="col" className="px-3 py-2 text-left font-semibold">
                  Status
                </th>
              ) : null}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const rowScope = row.scope
              const market =
                rowScope.level === 'market'
                  ? dataset.markets.find((candidate) => candidate.id === rowScope.marketId)
                  : undefined
              return (
                <tr key={scopeKey(row.scope)} className="border-t border-line">
                  <th scope="row" className="px-3 py-2 text-left font-medium">
                    <DrillLink
                      scope={row.scope}
                      actions={actions}
                      className="text-action hover:text-action-hover hover:underline"
                    >
                      {row.name}
                    </DrillLink>
                  </th>
                  <td className={cell}>{formatMoney(row.actual, { locale, currency })}</td>
                  <td className={cell}>
                    {formatPercent(scopeTotal === 0 ? null : (row.actual / scopeTotal) * 100, { locale })}
                  </td>
                  <td className={cell}>{formatPercent(row.growthPct, { locale, signed: true })}</td>
                  <td className={cell}>{formatPercent(row.attainmentPct, { locale })}</td>
                  {showStatus ? (
                    <td className="px-3 py-2">
                      {market ? <StatusBadge status={market.kpis.status} /> : null}
                    </td>
                  ) : null}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </section>
  )
}
