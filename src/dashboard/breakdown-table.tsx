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
import { Card, CardTitle } from '#/ui/card'
import { StatusBadge } from '#/ui/status-badge'
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableRowHead,
} from '#/ui/table'
import type { DrillActions } from './drill'
import { DrillLink } from './drill-link'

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

  return (
    <Card>
      <CardTitle>{title}</CardTitle>
      <Table>
        <TableCaption>{title}, revenue and performance. Select a name to drill in.</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead align="end">Revenue</TableHead>
            <TableHead align="end">Share of total</TableHead>
            <TableHead align="end">Growth YoY</TableHead>
            <TableHead align="end">Attainment</TableHead>
            {showStatus ? <TableHead>Status</TableHead> : null}
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row) => {
            const rowScope = row.scope
            const market =
              rowScope.level === 'market'
                ? dataset.markets.find((candidate) => candidate.id === rowScope.marketId)
                : undefined
            return (
              <TableRow key={scopeKey(row.scope)} className="first:border-t">
                <TableRowHead>
                  <DrillLink
                    scope={row.scope}
                    actions={actions}
                    className="text-action hover:text-action-hover hover:underline"
                  >
                    {row.name}
                  </DrillLink>
                </TableRowHead>
                <TableCell numeric>{formatMoney(row.actual, { locale, currency })}</TableCell>
                <TableCell numeric>
                  {formatPercent(scopeTotal === 0 ? null : (row.actual / scopeTotal) * 100, { locale })}
                </TableCell>
                <TableCell numeric>{formatPercent(row.growthPct, { locale, signed: true })}</TableCell>
                <TableCell numeric>{formatPercent(row.attainmentPct, { locale })}</TableCell>
                {showStatus ? (
                  <TableCell>{market ? <StatusBadge status={market.kpis.status} /> : null}</TableCell>
                ) : null}
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </Card>
  )
}
