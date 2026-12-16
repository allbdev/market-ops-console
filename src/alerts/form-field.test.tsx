/** Tests for FormField: label, hint and error are all tied to the control. */
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Input } from '#/ui/input'
import { FormField } from './form-field'

describe('FormField', () => {
  it('names the control and describes it with the hint', () => {
    render(
      <FormField id="threshold" label="Threshold" hint="From 50% to 150%.">
        {(control) => <Input {...control} />}
      </FormField>,
    )
    const input = screen.getByRole('textbox', { name: 'Threshold' })
    expect(input).toHaveAccessibleDescription('From 50% to 150%.')
    expect(input).toHaveAttribute('aria-invalid', 'false')
  })

  it('adds the error to the description and marks the control invalid', () => {
    render(
      <FormField id="name" label="Name" hint="Shown in the list." error="Give the rule a name">
        {(control) => <Input {...control} />}
      </FormField>,
    )
    const input = screen.getByRole('textbox', { name: 'Name' })
    expect(input).toHaveAccessibleDescription('Shown in the list. Give the rule a name')
    expect(input).toHaveAttribute('aria-invalid', 'true')
  })
})
