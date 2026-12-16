/** Stories for CompareRadarChart: four markets, and one market on its own. */
import preview from '../../.storybook/preview'
import { radarProfile, radarScales } from '#/domain/compare'
import { dataset } from '#/test/dataset'
import { CompareRadarChart } from './compare-radar-chart'

const scales = radarScales(dataset)
const profilesFor = (ids: Array<string>) => ids.map((id) => radarProfile(dataset, id, '2026-03', scales))

const meta = preview.meta({
  component: CompareRadarChart,
  args: {
    profiles: profilesFor(['de', 'gb', 'fr', 'it']),
    summary: 'Radar comparing Germany, United Kingdom, France and Italy in March 2026.',
  },
  decorators: [
    (Story) => (
      <div className="w-[520px] bg-surface p-4">
        <Story />
      </div>
    ),
  ],
})

export const FourMarkets = meta.story({})
export const OneMarket = meta.story({
  args: { profiles: profilesFor(['cn']), summary: 'Radar showing China in March 2026.' },
})
