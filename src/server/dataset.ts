/**
 * Server-side access to the dataset: the one place `data.json` is read and parsed.
 *
 * Used by the `/api/data` route and by server rendering (through `state/dataset-query.ts`).
 * In a real product this module would query a database or a warehouse; everything above it
 * only sees a parsed, typed `Dataset`.
 */
import { DatasetSchema } from '#/contract/dataset'
import type { Dataset } from '#/contract/dataset'
import rawDataset from '#/data/data.json'

let parsedDataset: Dataset | undefined

/**
 * Returns the dataset, parsed and integrity-checked against the contract.
 * Parsed on first use and then reused, since the file never changes while the server runs.
 * Throws if the file breaks the contract, which surfaces as a 500 instead of a broken chart.
 */
export function loadDataset(): Dataset {
  parsedDataset ??= DatasetSchema.parse(rawDataset)
  return parsedDataset
}
