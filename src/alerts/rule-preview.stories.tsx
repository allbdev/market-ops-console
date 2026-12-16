/** Stories for RulePreview: a rule that matches, one that matches nothing, and an incomplete one. */
import preview from '../../.storybook/preview'
import { dataset } from '#/test/dataset'
import { RulePreview } from './rule-preview'

const meta = preview.meta({
  component: RulePreview,
  args: {
    dataset,
    period: '2026-05',
    locale: 'en-US',
    rule: { metric: 'attainment', operator: 'below', threshold: 95, scope: { kind: 'all' } },
  },
  decorators: [
    (Story) => (
      <div className="w-[420px] bg-surface p-4">
        <Story />
      </div>
    ),
  ],
})

export const Matching = meta.story({})
export const NothingMatches = meta.story({
  args: { rule: { metric: 'share', operator: 'above', threshold: 90, scope: { kind: 'all' } } },
})
export const Incomplete = meta.story({ args: { rule: null } })
