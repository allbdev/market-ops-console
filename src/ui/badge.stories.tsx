/** Stories for Badge: every tone, side by side for contrast checks. */
import preview from '../../.storybook/preview'
import { Badge } from './badge'

const meta = preview.meta({ component: Badge, args: { children: 'Portfolio, May 2026' } })

export const Neutral = meta.story({})
export const Positive = meta.story({ args: { variant: 'positive', children: 'High confidence' } })
export const Caution = meta.story({ args: { variant: 'caution', children: 'Low confidence' } })
export const Negative = meta.story({ args: { variant: 'negative', children: 'Off track' } })
export const Quiet = meta.story({ args: { variant: 'quiet', children: 'Stopped' } })

export const AllTones = meta.story({
  render: () => (
    <div className="flex flex-wrap gap-3 bg-surface p-4">
      <Badge>Portfolio, May 2026</Badge>
      <Badge variant="positive">High confidence</Badge>
      <Badge variant="caution">Low confidence</Badge>
      <Badge variant="negative">Off track</Badge>
      <Badge variant="quiet">Stopped</Badge>
    </div>
  ),
})
