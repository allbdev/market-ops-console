/**
 * CompareTable: the radar's table alternative. One row per compared market with the real
 * values behind each axis, so the exact numbers are one click away and readable without the
 * drawing.
 */
import type { Period } from '#/contract/period'
import type { RadarProfile } from '#/domain/compare'
import { formatMoney, formatPercent, formatPeriod } from '#/domain/format'
import type { SupportedLocale } from '#/domain/format'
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
import { RADAR_AXIS_LABELS } from './compare-series'

export interface CompareTableProps {
  profiles: ReadonlyArray<RadarProfile>
  period: Period
  locale: SupportedLocale
  currency: string
}

/** The compared markets' revenue, growth, attainment and share as a table. */
export function CompareTable({ profiles, period, locale, currency }: CompareTableProps) {
  return (
    <Table>
      <TableCaption>Compared markets, {formatPeriod(period, locale, 'long')}</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Market</TableHead>
          <TableHead align="end">{RADAR_AXIS_LABELS.revenue}</TableHead>
          <TableHead align="end">{RADAR_AXIS_LABELS.growth}</TableHead>
          <TableHead align="end">{RADAR_AXIS_LABELS.attainment}</TableHead>
          <TableHead align="end">{RADAR_AXIS_LABELS.share}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {profiles.map((profile) => (
          <TableRow key={profile.marketId}>
            <TableRowHead>{profile.name}</TableRowHead>
            <TableCell numeric>
              {profile.values.revenue === null
                ? formatPercent(null, { locale })
                : formatMoney(profile.values.revenue, { locale, currency, compact: true })}
            </TableCell>
            <TableCell numeric>{formatPercent(profile.values.growth, { locale, signed: true })}</TableCell>
            <TableCell numeric>{formatPercent(profile.values.attainment, { locale })}</TableCell>
            <TableCell numeric>{formatPercent(profile.values.share, { locale })}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
