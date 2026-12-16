/** Tests for AbstainNotice: the period range the data covers, in the user's locale. */
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { dataset } from '#/test/dataset'
import { AbstainNotice } from './abstain-notice'

describe('AbstainNotice', () => {
  it('states the first and latest period of the data', () => {
    render(<AbstainNotice dataset={dataset} locale="en-US" />)
    expect(screen.getByText('Data covers Jun 2024 to May 2026')).toBeInTheDocument()
  })

  it('formats the periods for the locale', () => {
    render(<AbstainNotice dataset={dataset} locale="de-DE" />)
    expect(screen.getByText(/^Data covers/)).not.toHaveTextContent('May 2026')
  })
})
