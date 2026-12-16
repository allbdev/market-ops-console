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
import { DatabaseIcon } from './icons'

export interface SourceDataCardProps {
  citations: Array<ResolvedCitation>
  dataset: Dataset
  locale: SupportedLocale
}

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
      <table className="w-full text-xs tabular">
        <thead>
          <tr className="text-ink-muted">
            <th scope="col" className="px-3 py-1.5 text-left font-semibold">
              #
            </th>
            <th scope="col" className="px-1 py-1.5 text-left font-semibold">
              Scope, period
            </th>
            <th scope="col" className="px-1 py-1.5 text-right font-semibold">
              Revenue
            </th>
            <th scope="col" className="px-1 py-1.5 text-right font-semibold">
              <abbr title="Forecast attainment" className="no-underline">
                vs fcst
              </abbr>
            </th>
            <th scope="col" className="px-3 py-1.5 text-right font-semibold">
              <abbr title="Growth vs the same month a year earlier" className="no-underline">
                YoY
              </abbr>
            </th>
          </tr>
        </thead>
        <tbody>
          {citations.map((citation, index) => (
            <tr key={index} className="border-t border-line">
              <td className="px-3 py-1.5 font-bold text-ai">{index + 1}</td>
              {citation.status === 'resolved' ? (
                <>
                  <th scope="row" className="px-1 py-1.5 text-left font-medium">
                    {scopeName(dataset, citation.scope)}, {formatPeriod(citation.period, locale)}
                  </th>
                  <td className="px-1 py-1.5 text-right">
                    {formatMoney(citation.kpis.actual, { locale, currency, compact: true })}
                  </td>
                  <td className="px-1 py-1.5 text-right">
                    {formatPercent(citation.kpis.attainmentPct, { locale })}
                  </td>
                  <td
                    className={
                      (citation.kpis.growthPct ?? 0) < 0
                        ? 'px-3 py-1.5 text-right text-status-off'
                        : 'px-3 py-1.5 text-right'
                    }
                  >
                    {formatPercent(citation.kpis.growthPct, { locale, signed: true })}
                  </td>
                </>
              ) : (
                <>
                  <th scope="row" className="px-1 py-1.5 text-left font-medium text-ink-muted">
                    {citation.label}
                  </th>
                  <td colSpan={3} className="px-3 py-1.5 text-right text-ink-muted">
                    Not found in the data
                  </td>
                </>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}
