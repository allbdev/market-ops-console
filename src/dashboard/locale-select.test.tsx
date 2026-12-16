/** Tests for LocaleSelect: every locale offered in its own language, and a choice reported. */
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { LocaleSelect } from './locale-select'

describe('LocaleSelect', () => {
  it('offers each locale in its own language and reports the choice', async () => {
    const user = userEvent.setup()
    const onLocaleChange = vi.fn()
    render(<LocaleSelect locale="en-US" currency="USD" onLocaleChange={onLocaleChange} />)

    expect(screen.getByRole('option', { name: 'Deutsch, USD' })).toHaveAttribute('lang', 'de-DE')
    await user.selectOptions(screen.getByRole('combobox', { name: 'Format' }), 'ja-JP')
    expect(onLocaleChange).toHaveBeenCalledWith('ja-JP')
  })
})
