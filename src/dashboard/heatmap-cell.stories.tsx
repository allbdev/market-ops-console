/** Stories for HeatmapCell: a dark band, a light band, the cell in view, and no figure. */
import { expect, fn } from 'storybook/test'
import preview from '../../.storybook/preview'
import { HeatmapCell } from './heatmap-cell'

const meta = preview.meta({
  component: HeatmapCell,
  args: {
    growthPct: -31.05,
    text: '-31%',
    label: 'Germany, March 2026: -31% versus a year earlier',
    tabIndex: 0,
    isCurrent: false,
    onActivate: fn(),
    onKeyDown: fn(),
    onFocus: fn(),
  },
  decorators: [
    (Story) => (
      <table>
        <tbody>
          <tr>
            <Story />
          </tr>
        </tbody>
      </table>
    ),
  ],
})

export const SharpDecline = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('button', { name: /^Germany, March 2026/ }))
    await expect(args.onActivate).toHaveBeenCalledOnce()
  },
})

export const ModestGrowth = meta.story({
  args: { growthPct: 4.2, text: '+4%', label: 'France, May 2026: +4% versus a year earlier' },
})

export const StrongGrowth = meta.story({
  args: { growthPct: 18.2, text: '+18%', label: 'China, May 2026: +18% versus a year earlier' },
})

export const InView = meta.story({ args: { isCurrent: true } })

export const NoPriorYear = meta.story({
  args: { growthPct: null, text: 'n/a', label: 'Germany, June 2024: n/a, no figure a year earlier' },
})
