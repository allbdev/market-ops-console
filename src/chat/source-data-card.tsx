/**
 * "Source data, not AI": the real numbers behind an answer's citations, straight from the
 * dataset, shown next to the AI text so the user can check the claim.
 *
 * Deliberately styled as the ledger (Inter, white, table) and not as AI content (no violet, no
 * serif): this is the authoritative half of the answer.
 */
import type { Dataset } from '#/contract/dataset'
import type { ResolvedCitation } from '#/domain/citations'
import { formatMoney, formatPercent, formatPeriod } from '#/domain/format'
import type { SupportedLocale } from '#/domain/format'
import { scopeName } from '#/domain/scope'
import { cn } from '#/lib/utils'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TableRowHead } from '#/ui/table'
import { DatabaseIcon } from './icons'

export interface SourceDataCardProps {
  citations: Array<ResolvedCitation>
  dataset: Dataset
  locale: SupportedLocale
}

/** A titled table with one row per citation: revenue, attainment and year-on-year growth. */
export function SourceDataCard({ citations, dataset, locale }: SourceDataCardProps) {
  const currency = dataset.meta.currency

  return (
    <section
      aria-label="Source data for this answer"
      className="overflow-hidden rounded-lg border border-line bg-surface"
    >
      <div className="flex items-center justify-between gap-2 border-b border-line bg-surface-subtle px-3 py-2">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-source uppercase">
          <DatabaseIcon />
          Source data, not AI
        </span>
        <span className="text-[11px] text-ink-muted">From the dataset</span>
      </div>
      <Table className="text-xs tabular">
        <TableHeader className="bg-transparent">
          <TableRow>
            <TableHead className="py-1.5">#</TableHead>
            <TableHead className="px-1 py-1.5">Scope, period</TableHead>
            <TableHead align="end" className="px-1 py-1.5">
              Revenue
            </TableHead>
            <TableHead align="end" className="px-1 py-1.5">
              <abbr title="Forecast attainment" className="no-underline">
                vs fcst
              </abbr>
            </TableHead>
            <TableHead align="end" className="py-1.5">
              <abbr title="Growth vs the same month a year earlier" className="no-underline">
                YoY
              </abbr>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {citations.map((citation, index) => (
            <TableRow key={index} className="first:border-t">
              <TableCell className="py-1.5 font-bold text-ai">{index + 1}</TableCell>
              {citation.status === 'resolved' ? (
                <>
                  <TableRowHead className="px-1 py-1.5">
                    {scopeName(dataset, citation.scope)}, {formatPeriod(citation.period, locale)}
                  </TableRowHead>
                  <TableCell numeric className="px-1 py-1.5">
                    {formatMoney(citation.kpis.actual, { locale, currency, compact: true })}
                  </TableCell>
                  <TableCell numeric className="px-1 py-1.5">
                    {formatPercent(citation.kpis.attainmentPct, { locale })}
                  </TableCell>
                  <TableCell
                    numeric
                    className={cn('py-1.5', (citation.kpis.growthPct ?? 0) < 0 && 'text-status-off')}
                  >
                    {formatPercent(citation.kpis.growthPct, { locale, signed: true })}
                  </TableCell>
                </>
              ) : (
                <>
                  <TableRowHead className="px-1 py-1.5 text-ink-muted">{citation.label}</TableRowHead>
                  <TableCell colSpan={3} numeric className="py-1.5 text-ink-muted">
                    Not found in the data
                  </TableCell>
                </>
              )}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </section>
  )
}
