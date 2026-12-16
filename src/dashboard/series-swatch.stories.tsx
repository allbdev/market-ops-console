/** Stories for SeriesSwatch: the legend line sample for each comparison slot. */
import preview from '../../.storybook/preview'
import { SeriesSwatch } from './series-swatch'

const meta = preview.meta({ component: SeriesSwatch, args: { index: 0 } })

export const First = meta.story({})
export const Second = meta.story({ args: { index: 1 } })
export const Third = meta.story({ args: { index: 2 } })
export const Fourth = meta.story({ args: { index: 3 } })
