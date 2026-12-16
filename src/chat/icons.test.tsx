/** Tests for the chat icons: all decorative, and sized as asked. */
import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import * as icons from './icons'

describe('chat icons', () => {
  it.each(Object.entries(icons))('%s is hidden from screen readers', (_name, Icon) => {
    const { container } = render(<Icon />)
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
  })

  it('takes a size where offered', () => {
    const { container } = render(<icons.SparkIcon size={18} />)
    expect(container.querySelector('svg')).toHaveAttribute('width', '18')
  })
})
