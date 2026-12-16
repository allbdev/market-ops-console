/**
 * MarketMapTable: the map's data as a table, the accessible alternative to the choropleth.
 * Every market with its region, all three metrics and its status; each name drills in, and a
 * market that matches an active alert rule carries an `AlertMarker`, as on the map.
 */
import type { Dataset } from '#/contract/dataset'
import type { Period } from '#/contract/period'
import type { MarketAlert } from '#/domain/alerts'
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
import { AlertMarker } from './alert-marker'
import type { DrillActions } from './drill'
import { DrillLink } from './drill-link'

export interface MarketMapTableProps {
  dataset: Dataset
  period: Period
  /** The alert rules each market matches, keyed by market id (`alertsByMarket`). */
  alerts: ReadonlyMap<string, ReadonlyArray<MarketAlert>>
  locale: SupportedLocale
  actions: DrillActions
}

/** Every market with forecast attainment, growth, market share and status. */
export function MarketMapTable({ dataset, period, alerts, locale, actions }: MarketMapTableProps) {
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
              <span className="flex items-center gap-1.5">
                <DrillLink
                  scope={{ level: 'market', marketId: row.market.id }}
                  actions={actions}
                  className="text-action hover:text-action-hover hover:underline"
                >
                  {row.market.name}
                </DrillLink>
                <AlertMarker alerts={alerts.get(row.market.id) ?? []} compact />
              </span>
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
