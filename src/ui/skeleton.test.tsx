/** Tests for Skeleton: it announces what is loading. */
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Skeleton } from './skeleton'

describe('Skeleton', () => {
  it('is a status message naming what is loading', () => {
    render(<Skeleton label="Loading revenue chart" className="h-64" />)
    expect(screen.getByRole('status')).toHaveTextContent('Loading revenue chart')
  })
})
