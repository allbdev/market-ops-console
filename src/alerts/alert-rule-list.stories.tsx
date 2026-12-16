/** Stories for AlertRuleList: the seeded rules, one being saved, and no rules. */
import preview from '../../.storybook/preview'
import { SEED_ALERT_RULES } from '#/server/alert-store'
import { dataset } from '#/test/dataset'
import { AlertRuleList } from './alert-rule-list'

const meta = preview.meta({
  component: AlertRuleList,
  args: { rules: SEED_ALERT_RULES, dataset, locale: 'en-US' },
  decorators: [
    (Story) => (
      <div className="w-[480px] bg-ground p-4">
        <Story />
      </div>
    ),
  ],
})

export const Seeded = meta.story({})
export const OneSaving = meta.story({ args: { savingRuleIds: new Set(['seed-shrinking']) } })
export const Empty = meta.story({ args: { rules: [] } })
