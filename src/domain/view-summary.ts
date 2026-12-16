/**
 * View summary: a short written account of what the dashboard shows for a scope and a period,
 * with citations to the data it used. The mock assistant streams it when a question is about
 * the view on screen ("How is this market doing?").
 *
 * Pure functions over the dataset, no React and no I/O. This is templated text filled with real
 * numbers, not a language model: every figure comes from the same KPI functions the dashboard
 * uses, so the answer can't disagree with the tiles next to it.
 */
import type { Citation } from '#/contract/chat'
import type { Dataset } from '#/contract/dataset'
import type { MarketStatus } from '#/contract/market-status'
import type { Period } from '#/contract/period'
import { formatMoney, formatPercent, formatPeriod } from './format'
import type { SupportedLocale } from './format'
import { anomaliesInScope, marketsInScope, strongestGrower } from './insights'
import { breakdown, scopeKpis } from './kpis'
import type { ScopeKpis } from './kpis'
import { scopeKey, scopeLongName } from './scope'
import type { Scope } from './scope'

/** The written answer and the data it cites, in the order the text mentions it. */
export interface ViewSummary {
  text: string
  citations: Array<Citation>
}

const STATUS_WORDS: Record<MarketStatus, string> = {
  on_track: 'on track',
  at_risk: 'at risk',
  off_track: 'off track',
}

/** A citation pointing at `scope` in `period`, labelled the way the chips show it. */
export function citationFor(
  dataset: Dataset,
  scope: Scope,
  period: Period,
  locale: SupportedLocale,
): Citation {
  const label = `${scopeLongName(dataset, scope)}, ${formatPeriod(period, locale)}`
  switch (scope.level) {
    case 'portfolio':
      return { period, label }
    case 'region':
      return { regionId: scope.regionId, period, label }
    case 'market':
      return { marketId: scope.marketId, period, label }
    case 'product':
      return { marketId: scope.marketId, productId: scope.productId, period, label }
  }
}

/** "Revenue was $1.7M against a $1.8M forecast, 92.2% of forecast, and -9.7% versus May 2025." */
function headline(
  kpis: ScopeKpis,
  currency: string,
  locale: SupportedLocale,
  priorYearLabel: string,
): string {
  const money = (value: number) => formatMoney(value, { locale, currency, compact: true })
  const attainment = formatPercent(kpis.attainmentPct, { locale })
  const growth = formatPercent(kpis.growthPct, { locale, signed: true })
  return (
    `Revenue was ${money(kpis.actual)} against a ${money(kpis.forecast)} forecast, ` +
    `${attainment} of forecast, and ${growth} versus ${priorYearLabel}.`
  )
}

/** The status sentence: a market's own flag, or how many markets in a region or the portfolio are flagged. */
function statusSentence(dataset: Dataset, scope: Scope): string | null {
  if (scope.level === 'product') return null
  const markets = marketsInScope(dataset, scope)

  if (scope.level === 'market') {
    const status = markets[0]?.kpis.status
    return status === undefined ? null : `Its status in the latest data is ${STATUS_WORDS[status]}.`
  }

  const offTrack = markets.filter((market) => market.kpis.status === 'off_track').length
  const atRisk = markets.filter((market) => market.kpis.status === 'at_risk').length
  if (offTrack + atRisk === 0) return `All ${markets.length} markets are on track in the latest data.`
  return `In the latest data, ${offTrack} of ${markets.length} markets are off track and ${atRisk} at risk.`
}

/**
 * The weakest part one level down, by forecast attainment: the weakest market of the portfolio
 * or a region, or the weakest product of a market. `null` for a product, which has no parts.
 */
function weakestChild(dataset: Dataset, scope: Scope, period: Period): ScopeKpis | null {
  if (scope.level === 'product') return null
  // Portfolio and region both name a market (not a region), since markets are what users act on.
  const candidates =
    scope.level === 'market'
      ? breakdown(dataset, scope, period)
      : marketsInScope(dataset, scope).map((market) =>
          scopeKpis(dataset, { level: 'market', marketId: market.id }, period),
        )
  const ranked = candidates
    .filter((child) => child.attainmentPct !== null)
    .sort((a, b) => (a.attainmentPct ?? 0) - (b.attainmentPct ?? 0))
  return ranked[0] ?? null
}

/**
 * Summarises the view: headline numbers, status, the weakest part one level down, and the most
 * recent anomaly up to the period, each with a citation.
 *
 * @param locale Number and date format. The server answers in the default locale.
 */
export function summariseView(
  dataset: Dataset,
  scope: Scope,
  period: Period,
  locale: SupportedLocale = 'en-US',
): ViewSummary {
  const currency = dataset.meta.currency
  const kpis = scopeKpis(dataset, scope, period)
  const periodLabel = formatPeriod(period, locale, 'long')
  // Growth compares with the same month a year earlier, so say which month that is.
  const [year = '', month = ''] = period.split('-')
  const priorYearLabel = formatPeriod(`${Number(year) - 1}-${month}`, locale, 'long')

  const sentences = [
    `${scopeLongName(dataset, scope)}, ${periodLabel}: ${headline(kpis, currency, locale, priorYearLabel)}`,
  ]
  const citations: Array<Citation> = [citationFor(dataset, scope, period, locale)]

  const status = statusSentence(dataset, scope)
  if (status !== null) sentences.push(status)

  const weakest = weakestChild(dataset, scope, period)
  if (weakest !== null) {
    const kind = scope.level === 'market' ? 'product' : 'market'
    // Named by its measure, not as "the weakest": the dashboard's tile ranks the same parts by
    // growth, and one part can lead on growth and trail on forecast (Nuvora in Germany, May
    // 2026). When that happens the answer says so, so it reads with the tile, not against it.
    const bestGrower = strongestGrower(dataset, scope, period)
    const alsoBestGrower =
      bestGrower !== null && scopeKey(bestGrower.scope) === scopeKey(weakest.scope)
        ? `, the best growth of the ${kind}s here, which is why the dashboard shows it as the strongest`
        : ''
    sentences.push(
      `The ${kind} furthest behind forecast is ${weakest.name}, at ${formatPercent(weakest.attainmentPct, { locale })} of forecast ` +
        `(${formatPercent(weakest.growthPct, { locale, signed: true })} year on year${alsoBestGrower}).`,
    )
    citations.push(citationFor(dataset, weakest.scope, period, locale))
  }

  // The latest anomaly up to the period: looking at January, a March dip hasn't happened yet.
  const anomaly = anomaliesInScope(dataset, scope)
    .filter((scoped) => scoped.anomaly.period <= period)
    .at(-1)
  if (anomaly !== undefined) {
    const anomalyScope: Scope = { level: 'market', marketId: anomaly.market.id }
    sentences.push(
      `The data provider flagged ${anomaly.market.name} in ${formatPeriod(anomaly.anomaly.period, locale, 'long')}: ` +
        `${anomaly.anomaly.note}`,
    )
    citations.push(citationFor(dataset, anomalyScope, anomaly.anomaly.period, locale))
  }

  return { text: sentences.join(' '), citations }
}
