/**
 * MarketMapTable: the map's data as a table, the accessible alternative to the choropleth.
 * Every market with its region, all three metrics and its status; each name drills in.
 */
import type { Dataset } from '#/contract/dataset'
import type { Period } from '#/contract/period'
import { formatPercent } from '#/domain/format'
import type { SupportedLocale } from '#/domain/format'
import { marketKpis } from '#/domain/kpis'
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

export interface MarketMapTableProps {
  dataset: Dataset
  period: Period
  locale: SupportedLocale
  actions: DrillActions
}

/** Every market with forecast attainment, growth, market share and status. */
export function MarketMapTable({ dataset, period, locale, actions }: MarketMapTableProps) {
  const rows = marketKpis(dataset, period)
  const regionName = (regionId: string) =>
    dataset.regions.find((region) => region.id === regionId)?.name ?? regionId

  return (
    <Table>
      <TableCaption>Every market with forecast attainment, growth, market share and status.</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Market</TableHead>
          <TableHead>Region</TableHead>
          <TableHead align="end">Attainment</TableHead>
          <TableHead align="end">Growth YoY</TableHead>
          <TableHead align="end">Market share</TableHead>
          <TableHead>Status</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((row) => (
          <TableRow key={row.market.id} className="first:border-t">
            <TableRowHead>
              <DrillLink
                scope={{ level: 'market', marketId: row.market.id }}
                actions={actions}
                className="text-action hover:text-action-hover hover:underline"
              >
                {row.market.name}
              </DrillLink>
            </TableRowHead>
            <TableCell>{regionName(row.market.regionId)}</TableCell>
            <TableCell numeric>{formatPercent(row.attainmentPct, { locale })}</TableCell>
            <TableCell numeric>{formatPercent(row.growthPct, { locale, signed: true })}</TableCell>
            <TableCell numeric>{formatPercent(row.market.kpis.sharePct, { locale })}</TableCell>
            <TableCell>
              <StatusBadge status={row.market.kpis.status} />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
