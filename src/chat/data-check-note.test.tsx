/** Tests for DataCheckNote: one line per conflict, nothing when there are none. */
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { DataCheckNote } from './data-check-note'

describe('DataCheckNote', () => {
  it('lists each conflict under a named aside', () => {
    render(
      <DataCheckNote
        conflicts={[
          { rule: 'count', message: 'The answer names 3 markets, but the dataset flags 6.' },
          { rule: 'largest', message: 'The largest market is the United States, not Germany.' },
        ]}
      />,
    )
    const note = screen.getByRole('complementary', { name: 'Check against the data' })
    expect(screen.getAllByRole('listitem')).toHaveLength(2)
    expect(note).toHaveTextContent('the dataset flags 6')
  })

  it('renders nothing when nothing conflicts', () => {
    const { container } = render(<DataCheckNote conflicts={[]} />)
    expect(container).toBeEmptyDOMElement()
  })
})
