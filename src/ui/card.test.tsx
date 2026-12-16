/** Tests for Card: a section landmark named by its title, with actions and a footnote. */
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Card, CardActions, CardFootnote, CardHeader, CardTitle } from './card'

describe('Card', () => {
  it('is a region named by its title', () => {
    render(
      <Card>
        <CardHeader>
          <CardTitle>Needs attention</CardTitle>
          <CardActions>
            <button type="button">View as table</button>
          </CardActions>
        </CardHeader>
        <p>Body</p>
        <CardFootnote>Click a row to drill in.</CardFootnote>
      </Card>,
    )

    const card = screen.getByRole('region', { name: 'Needs attention' })
    expect(card).toContainElement(screen.getByRole('heading', { level: 2, name: 'Needs attention' }))
    expect(card).toContainElement(screen.getByRole('button', { name: 'View as table' }))
    expect(card).toHaveTextContent('Click a row to drill in.')
  })

  it('gives two cards on one page different names', () => {
    render(
      <>
        <Card>
          <CardTitle>First</CardTitle>
        </Card>
        <Card>
          <CardTitle>Second</CardTitle>
        </Card>
      </>,
    )
    expect(screen.getByRole('region', { name: 'First' })).toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Second' })).toBeInTheDocument()
  })
})
