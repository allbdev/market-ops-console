/**
 * Tests for AlertRuleForm: validation messages (empty name, taken name, out-of-range and
 * missing threshold, empty scope), the error summary taking focus, and a valid submit.
 */
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { dataset } from '#/test/dataset'
import { AlertRuleForm } from './alert-rule-form'

function renderForm() {
  const onCreate = vi.fn()
  render(
    <AlertRuleForm
      dataset={dataset}
      locale="en-US"
      existingNames={['Shrinking markets']}
      onCreate={onCreate}
    />,
  )
  return { onCreate, user: userEvent.setup() }
}

const submitButton = () => screen.getByRole('button', { name: 'Create rule' })

describe('AlertRuleForm', () => {
  it('lists every problem in a summary that takes focus, and sends nothing', async () => {
    const { user, onCreate } = renderForm()
    await user.clear(screen.getByRole('spinbutton', { name: 'Threshold (%)' }))
    await user.click(submitButton())

    const summary = await screen.findByRole('alert', { name: 'Fix 2 problems to save the rule' })
    await waitFor(() => expect(summary).toHaveFocus())
    expect(within(summary).getByRole('link', { name: 'Give the rule a name' })).toBeInTheDocument()
    expect(within(summary).getByRole('link', { name: 'Enter a number' })).toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: 'Name' })).toHaveAttribute('aria-invalid', 'true')
    expect(onCreate).not.toHaveBeenCalled()
  })

  it('rejects a name already taken, whatever its case', async () => {
    const { user } = renderForm()
    await user.type(screen.getByRole('textbox', { name: 'Name' }), '  shrinking MARKETS ')
    await user.click(submitButton())
    expect(
      await screen.findByRole('link', { name: 'A rule with this name already exists.' }),
    ).toBeInTheDocument()
  })

  it('checks the threshold against the chosen metric', async () => {
    const { user } = renderForm()
    await user.type(screen.getByRole('textbox', { name: 'Name' }), 'Overshoot')
    const threshold = screen.getByRole('spinbutton', { name: 'Threshold (%)' })
    await user.clear(threshold)
    await user.type(threshold, '200')
    await user.click(submitButton())
    expect(
      await screen.findByRole('link', { name: 'Attainment thresholds go from 50% to 150%.' }),
    ).toBeInTheDocument()

    // Errors update as the user fixes them, without another submit.
    await user.clear(threshold)
    await user.type(threshold, '120')
    await waitFor(() => expect(screen.queryByRole('alert')).not.toBeInTheDocument())
  })

  it('asks for at least one market when the scope is a market list', async () => {
    const { user } = renderForm()
    await user.type(screen.getByRole('textbox', { name: 'Name' }), 'Hand-picked')
    await user.click(screen.getByRole('radio', { name: 'Pick markets' }))
    await user.click(submitButton())
    const link = await screen.findByRole('link', { name: 'Choose at least one market' })
    await user.click(link)
    expect(screen.getAllByRole('checkbox')[0]).toHaveFocus()
  })

  it('hands a valid draft to onCreate and clears itself', async () => {
    const { user, onCreate } = renderForm()
    await user.type(screen.getByRole('textbox', { name: 'Name' }), 'LATAM growth watch')
    await user.selectOptions(screen.getByRole('combobox', { name: 'Metric' }), 'growth')
    const threshold = screen.getByRole('spinbutton', { name: 'Threshold (%)' })
    await user.clear(threshold)
    await user.type(threshold, '3')
    await user.click(screen.getByRole('radio', { name: 'One region' }))
    await user.selectOptions(screen.getByRole('combobox', { name: 'Region' }), 'latam')
    await user.click(screen.getByRole('radio', { name: 'Info' }))

    expect(screen.getByText('Growth vs prior year below 3%, LATAM')).toBeInTheDocument()
    await user.click(submitButton())

    await waitFor(() =>
      expect(onCreate).toHaveBeenCalledWith({
        name: 'LATAM growth watch',
        metric: 'growth',
        operator: 'below',
        threshold: 3,
        scope: { kind: 'region', regionId: 'latam' },
        severity: 'info',
      }),
    )
    await waitFor(() => expect(screen.getByRole('textbox', { name: 'Name' })).toHaveValue(''))
  })

  it('waits while a save is in flight', () => {
    render(<AlertRuleForm dataset={dataset} locale="en-US" existingNames={[]} onCreate={vi.fn()} saving />)
    expect(screen.getByRole('button', { name: 'Saving…' })).toBeDisabled()
  })
})
