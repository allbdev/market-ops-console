/** Tests for SeriesSwatch: a decorative line sample in the slot's style. */
import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { SeriesSwatch } from './series-swatch'

describe('SeriesSwatch', () => {
  it('is hidden from screen readers and uses the slot’s line style', () => {
    const { container } = render(<SeriesSwatch index={1} />)
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
    expect(container.querySelector('line')).toHaveAttribute('stroke-dasharray', '6 4')
    expect(container.querySelector('rect')).not.toBeNull()
  })

  it('draws a solid line for the first slot', () => {
    const { container } = render(<SeriesSwatch index={0} />)
    expect(container.querySelector('line')).not.toHaveAttribute('stroke-dasharray')
  })
})
