/** Stories for MapLegend: one per metric. */
import preview from '../../.storybook/preview'
import { MapLegend } from './map-legend'

const meta = preview.meta({ component: MapLegend, args: { metric: 'attainment' } })

export const Attainment = meta.story({})

export const Growth = meta.story({ args: { metric: 'growth' } })

export const Share = meta.story({ args: { metric: 'share' } })
