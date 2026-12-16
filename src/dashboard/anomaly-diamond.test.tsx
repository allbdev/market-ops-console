/** Tests for AnomalyDiamond: drawn, but hidden from screen readers. */
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { AnomalyDiamond } from './anomaly-diamond'

describe('AnomalyDiamond', () => {
  it('is decorative', () => {
    render(<AnomalyDiamond />)
    expect(screen.getByTestId('anomaly-diamond')).toHaveAttribute('aria-hidden', 'true')
  })
})
