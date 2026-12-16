/** Stories for AlertRuleItem: a rule that matches markets, one that matches none, and one saving. */
import preview from '../../.storybook/preview'
import type { AlertRule } from '#/contract/alert-rule'
import { dataset } from '#/test/dataset'
import { AlertRuleItem } from './alert-rule-item'

const ATTAINMENT_RULE: AlertRule = {
  id: 'attainment',
  name: 'Attainment below 95%',
  metric: 'attainment',
  operator: 'below',
  threshold: 95,
  scope: { kind: 'all' },
  severity: 'warning',
  enabled: true,
}

const meta = preview.meta({
  component: AlertRuleItem,
  args: { rule: ATTAINMENT_RULE, dataset, period: '2026-05', locale: 'en-US' },
  decorators: [
    (Story) => (
      <ul className="w-[420px] bg-surface p-4">
        <Story />
      </ul>
    ),
  ],
})

export const Matching = meta.story({})

export const NoMatches = meta.story({
  args: {
    rule: {
      ...ATTAINMENT_RULE,
      id: 'apac-share',
      name: 'APAC share floor',
      metric: 'share',
      threshold: 5,
      scope: { kind: 'region', regionId: 'apac' },
      severity: 'info',
    },
  },
})

export const Saving = meta.story({
  args: {
    saving: true,
    rule: {
      ...ATTAINMENT_RULE,
      id: 'latam',
      name: 'LATAM growth watch',
      metric: 'growth',
      threshold: 3,
      scope: { kind: 'region', regionId: 'latam' },
      severity: 'info',
    },
  },
})
