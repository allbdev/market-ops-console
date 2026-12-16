/** Story for AnomalyDiamond: as it appears next to an anomaly note. */
import preview from '../../.storybook/preview'
import { AnomalyDiamond } from './anomaly-diamond'

const meta = preview.meta({ component: AnomalyDiamond })

export const Default = meta.story({})

export const NextToANote = meta.story({
  render: () => (
    <span className="flex items-center gap-1.5 text-xs text-ink-secondary">
      <AnomalyDiamond />
      Mar 2026, Germany: Revenue fell 27% versus the prior month.
    </span>
  ),
})
