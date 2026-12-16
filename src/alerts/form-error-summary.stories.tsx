/** Stories for FormErrorSummary: one problem and several. */
import preview from '../../.storybook/preview'
import { FormErrorSummary } from './form-error-summary'

const meta = preview.meta({
  component: FormErrorSummary,
  args: { problems: [{ fieldId: 'name', message: 'Give the rule a name' }] },
  decorators: [
    (Story) => (
      <div className="w-[380px] bg-surface p-4">
        <Story />
      </div>
    ),
  ],
})

export const OneProblem = meta.story({})
export const SeveralProblems = meta.story({
  args: {
    problems: [
      { fieldId: 'name', message: 'A rule with this name already exists.' },
      { fieldId: 'threshold', message: 'Attainment thresholds go from 50% to 150%.' },
      { fieldId: 'market', message: 'Choose at least one market' },
    ],
  },
})
