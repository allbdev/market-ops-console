/** Tests for StatusShape: a distinct, decorative shape per status. */
import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { STATUS_STYLES, StatusShape } from './status-shape'

describe('StatusShape', () => {
  it('is hidden from screen readers', () => {
    const { container } = render(<StatusShape status="at_risk" />)
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
  })

  it('draws a different shape for each status, so colour is not the only signal', () => {
    const paths = Object.values(STATUS_STYLES).map((style) => style.shapePath)
    expect(new Set(paths).size).toBe(paths.length)
  })

  it('uses the requested size', () => {
    const { container } = render(<StatusShape status="off_track" size={20} />)
    expect(container.querySelector('svg')).toHaveAttribute('width', '20')
  })
})
