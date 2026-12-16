/**
 * Stories for AlertRuleForm, one per state: empty, each kind of validation error, a filled-in
 * rule with its preview, and saving. The `play` functions fill the form like a user would.
 */
import { expect, fn, waitFor } from 'storybook/test'
import preview from '../../.storybook/preview'
import { dataset } from '#/test/dataset'
import { AlertRuleForm } from './alert-rule-form'

const meta = preview.meta({
  component: AlertRuleForm,
  args: {
    dataset,
    locale: 'en-US',
    existingNames: ['Attainment below 95%', 'Shrinking markets'],
    onCreate: fn(),
  },
  decorators: [
    (Story) => (
      <div className="w-[520px] bg-ground p-4">
        <Story />
      </div>
    ),
  ],
})

export const Empty = meta.story({})

export const MissingFields = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.clear(canvas.getByRole('spinbutton', { name: 'Threshold (%)' }))
    await userEvent.click(canvas.getByRole('button', { name: 'Create rule' }))
    const summary = await canvas.findByRole('alert', { name: 'Fix 2 problems to save the rule' })
    await waitFor(() => expect(summary).toHaveFocus())
    await expect(args.onCreate).not.toHaveBeenCalled()
  },
})

export const DuplicateName = meta.story({
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole('textbox', { name: 'Name' }), 'shrinking markets')
    await userEvent.click(canvas.getByRole('button', { name: 'Create rule' }))
    await expect(
      await canvas.findByRole('link', { name: 'A rule with this name already exists.' }),
    ).toBeVisible()
  },
})

export const ThresholdOutOfRange = meta.story({
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole('textbox', { name: 'Name' }), 'Overshoot')
    const threshold = canvas.getByRole('spinbutton', { name: 'Threshold (%)' })
    await userEvent.clear(threshold)
    await userEvent.type(threshold, '200')
    await userEvent.click(canvas.getByRole('button', { name: 'Create rule' }))
    await expect(
      await canvas.findByRole('link', { name: 'Attainment thresholds go from 50% to 150%.' }),
    ).toBeVisible()
  },
})

export const NoMarketsPicked = meta.story({
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole('textbox', { name: 'Name' }), 'Hand-picked')
    await userEvent.click(canvas.getByRole('radio', { name: 'Pick markets' }))
    await userEvent.click(canvas.getByRole('button', { name: 'Create rule' }))
    await expect(await canvas.findByRole('group', { name: 'Markets' })).toHaveAccessibleDescription(
      'Choose at least one market',
    )
  },
})

export const FilledIn = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.type(canvas.getByRole('textbox', { name: 'Name' }), 'LATAM growth watch')
    await userEvent.selectOptions(canvas.getByRole('combobox', { name: 'Metric' }), 'growth')
    const threshold = canvas.getByRole('spinbutton', { name: 'Threshold (%)' })
    await userEvent.clear(threshold)
    await userEvent.type(threshold, '3')
    await userEvent.click(canvas.getByRole('radio', { name: 'One region' }))
    await userEvent.selectOptions(canvas.getByRole('combobox', { name: 'Region' }), 'latam')
    await expect(canvas.getByText('Growth vs prior year below 3%, LATAM')).toBeVisible()
    await userEvent.click(canvas.getByRole('button', { name: 'Create rule' }))
    await waitFor(() => expect(args.onCreate).toHaveBeenCalledOnce())
  },
})

export const Saving = meta.story({ args: { saving: true } })
