/** Tests for ToggleGroup: single choice, no empty value, keyboard, and the chosen state. */
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { ToggleGroup, ToggleGroupItem } from './toggle-group'

const OPTIONS = ['attainment', 'growth', 'share'] as const

function renderGroup(onValueChange = vi.fn()) {
  render(
    <ToggleGroup
      aria-label="Colour map by"
      value="attainment"
      options={OPTIONS}
      onValueChange={onValueChange}
    >
      <ToggleGroupItem value="attainment">Attainment</ToggleGroupItem>
      <ToggleGroupItem value="growth">Growth</ToggleGroupItem>
      <ToggleGroupItem value="share">Share</ToggleGroupItem>
    </ToggleGroup>,
  )
  return onValueChange
}

describe('ToggleGroup', () => {
  it('is a named radio group that marks the chosen option', () => {
    renderGroup()
    expect(screen.getByRole('radiogroup', { name: 'Colour map by' })).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: 'Attainment' })).toBeChecked()
    expect(screen.getByRole('radio', { name: 'Growth' })).not.toBeChecked()
  })

  it('reports a new choice', async () => {
    const user = userEvent.setup()
    const onValueChange = renderGroup()
    await user.click(screen.getByRole('radio', { name: 'Growth' }))
    expect(onValueChange).toHaveBeenCalledWith('growth')
  })

  it('never reports an empty choice when the chosen option is clicked again', async () => {
    const user = userEvent.setup()
    const onValueChange = renderGroup()
    await user.click(screen.getByRole('radio', { name: 'Attainment' }))
    expect(onValueChange).not.toHaveBeenCalled()
  })

  it('moves between options with the arrow keys', async () => {
    const user = userEvent.setup()
    renderGroup()
    await user.tab()
    expect(screen.getByRole('radio', { name: 'Attainment' })).toHaveFocus()
    await user.keyboard('{ArrowRight}')
    expect(screen.getByRole('radio', { name: 'Growth' })).toHaveFocus()
  })
})
