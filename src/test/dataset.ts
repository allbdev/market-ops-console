/**
 * Test helper: the real dataset, parsed once through the contract.
 *
 * Domain tests run against the real `data.json` on purpose. The numbers they pin (portfolio
 * revenue, Germany's March dip) are the story the dashboard has to tell, so a change to the
 * data or the maths that breaks that story fails a test.
 */
import { DatasetSchema } from '#/contract/dataset'
import rawDataset from '#/data/data.json'

export const dataset = DatasetSchema.parse(rawDataset)
