/**
 * "Check against the data": compares a few factual claims in an AI answer with the dataset and
 * reports the ones that don't hold. Pure functions, no React and no I/O.
 *
 * The checks are deliberately narrow, rule-based and conservative. They read the answer text,
 * never which canned answer it is, and they only flag a conflict when the wording is
 * unambiguous: a clause that mixes "on plan" and "below forecast" is skipped rather than
 * guessed at. A clean result therefore means "no conflict found", not "verified"; the UI
 * shows nothing in that case instead of claiming the answer is correct.
 *
 * Rules:
 *  - count:   "Three markets … at risk" vs the number of markets the data flags.
 *  - status:  markets called on/close to plan while the data flags them, or the reverse.
 *  - largest: "X is the largest market" vs the market with the most revenue.
 */
import type { Dataset, Market } from '#/contract/dataset'
import type { MarketStatus } from '#/contract/market-status'
import type { Period } from '#/contract/period'
import { marketKpis, marketsNeedingAttention } from './kpis'

export interface AnswerConflict {
  rule: 'count' | 'status' | 'largest'
  /** One sentence for the user, saying what the answer claims and what the data says. */
  message: string
}

const NUMBER_WORDS: Record<string, number> = {
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10,
  eleven: 11,
  twelve: 12,
}

const POSITIVE_STATUS = /\b(on plan|close to plan|near plan|on track|ahead of (?:forecast|plan))\b/i
const NEGATIVE_STATUS =
  /\b(below (?:forecast|plan)|under (?:its )?(?:forecast|plan)|off[- ]track|at risk|behind plan)\b/i

const STATUS_WORDS: Record<MarketStatus, string> = {
  on_track: 'on track',
  at_risk: 'at risk',
  off_track: 'off track',
}

/** Splits text into clauses: sentences, and the parts of a sentence separated by ";" or ":". */
function clauses(text: string): Array<string> {
  return text
    .split(/[.;:!?]\s+|\n+/)
    .map((clause) => clause.trim())
    .filter((clause) => clause.length > 0)
}

/** Markets named in a clause, in the order the dataset lists them. */
function marketsNamedIn(clause: string, markets: ReadonlyArray<Market>): Array<Market> {
  return markets.filter((market) => new RegExp(`\\b${market.name}\\b`).test(clause))
}

/** "United Kingdom, France and Spain": a readable list for messages. */
function listNames(names: ReadonlyArray<string>): string {
  if (names.length <= 1) return names.join('')
  return `${names.slice(0, -1).join(', ')} and ${names.at(-1) ?? ''}`
}

function checkCount(text: string, dataset: Dataset, period: Period): Array<AnswerConflict> {
  const flagged = marketsNeedingAttention(dataset, period)
  const conflicts: Array<AnswerConflict> = []

  for (const clause of clauses(text)) {
    const match = /\b(\d+|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve) markets?\b/i.exec(
      clause,
    )
    if (!match?.[1] || !/\b(at risk|off[- ]track)\b/i.test(clause)) continue

    const claimed = NUMBER_WORDS[match[1].toLowerCase()] ?? Number(match[1])
    if (claimed === flagged.length) continue

    const offTrack = flagged.filter((entry) => entry.status === 'off_track').map((entry) => entry.market.name)
    const atRisk = flagged.filter((entry) => entry.status === 'at_risk').map((entry) => entry.market.name)
    conflicts.push({
      rule: 'count',
      message:
        `The answer names ${claimed} ${claimed === 1 ? 'market' : 'markets'}, but the dataset flags ${flagged.length}: ` +
        `${listNames(offTrack)} off track; ${listNames(atRisk)} at risk.`,
    })
  }
  return conflicts
}

function checkStatus(text: string, dataset: Dataset): Array<AnswerConflict> {
  const conflicts: Array<AnswerConflict> = []

  for (const clause of clauses(text)) {
    const positive = POSITIVE_STATUS.exec(clause)
    const negative = NEGATIVE_STATUS.exec(clause)
    // Mixed wording ("Italy is under forecast; Spain is close to plan" in one clause) is
    // ambiguous about which market each phrase describes, so it is not checked.
    if ((positive && negative) || (!positive && !negative)) continue

    const named = marketsNamedIn(clause, dataset.markets)
    const contradicted = named.filter((market) =>
      positive ? market.kpis.status !== 'on_track' : market.kpis.status === 'on_track',
    )
    if (contradicted.length === 0) continue

    const phrase = (positive ?? negative)?.[1] ?? ''
    const verb = contradicted.length === 1 ? 'is' : 'are'
    const actual = contradicted.map((market) => `${market.name} ${STATUS_WORDS[market.kpis.status]}`)
    conflicts.push({
      rule: 'status',
      message: `The answer says ${listNames(contradicted.map((market) => market.name))} ${verb} ${phrase}, but the dataset has ${listNames(actual)}.`,
    })
  }
  return conflicts
}

function checkLargest(text: string, dataset: Dataset, period: Period): Array<AnswerConflict> {
  const ranked = marketKpis(dataset, period).sort((a, b) => b.actual - a.actual)
  const largest = ranked[0]
  if (!largest) return []

  const conflicts: Array<AnswerConflict> = []
  for (const clause of clauses(text)) {
    if (!/\blargest market\b/i.test(clause)) continue
    const claimed = marketsNamedIn(clause, dataset.markets)[0]
    if (!claimed || claimed.id === largest.market.id) continue

    const claimedRevenue = ranked.find((entry) => entry.market.id === claimed.id)?.actual ?? 0
    const share = Math.round((claimedRevenue / largest.actual) * 100)
    conflicts.push({
      rule: 'largest',
      message: `The answer calls ${claimed.name} the largest market, but ${largest.market.name} is larger: ${claimed.name} has ${share}% of ${largest.market.name}’s revenue.`,
    })
  }
  return conflicts
}

/**
 * Checks an answer's claims against the dataset at `period` (status flags are the dataset's
 * latest judgement). Returns the conflicts found, or an empty list.
 */
export function checkAnswerAgainstData(
  text: string,
  dataset: Dataset,
  period: Period,
): Array<AnswerConflict> {
  return [
    ...checkCount(text, dataset, period),
    ...checkStatus(text, dataset),
    ...checkLargest(text, dataset, period),
  ]
}
