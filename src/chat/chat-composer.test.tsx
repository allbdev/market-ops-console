/** Tests for ChatComposer: sending, Enter vs Shift+Enter, validation, and Stop while streaming. */
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { ChatComposer } from './chat-composer'

function renderComposer(streaming = false) {
  const onAsk = vi.fn()
  const onStop = vi.fn()
  const user = userEvent.setup()
  render(<ChatComposer streaming={streaming} onAsk={onAsk} onStop={onStop} />)
  return { onAsk, onStop, user, input: screen.getByLabelText('Ask about the data') }
}

describe('ChatComposer', () => {
  it('sends the trimmed question with Ask and clears the box', async () => {
    const { onAsk, user, input } = renderComposer()
    await user.type(input, '  Why did Germany dip?  ')
    await user.click(screen.getByRole('button', { name: 'Ask' }))
    expect(onAsk).toHaveBeenCalledWith('Why did Germany dip?')
    expect(input).toHaveValue('')
  })

  it('sends with Enter and adds a line with Shift+Enter', async () => {
    const { onAsk, user, input } = renderComposer()
    await user.type(input, 'Line one{Shift>}{Enter}{/Shift}line two')
    expect(onAsk).not.toHaveBeenCalled()
    expect(input).toHaveValue('Line one\nline two')
    await user.keyboard('{Enter}')
    expect(onAsk).toHaveBeenCalledWith('Line one\nline two')
  })

  it('asks for a question instead of sending an empty one', async () => {
    const { onAsk, user, input } = renderComposer()
    await user.type(input, '   ')
    await user.click(screen.getByRole('button', { name: 'Ask' }))
    expect(onAsk).not.toHaveBeenCalled()
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(input).toHaveAccessibleDescription('Type a question first.')
  })

  it('offers Stop and disables Ask while an answer streams', async () => {
    const { onAsk, onStop, user, input } = renderComposer(true)
    expect(screen.getByRole('button', { name: 'Ask' })).toBeDisabled()
    await user.type(input, 'Another question{Enter}')
    expect(onAsk).not.toHaveBeenCalled()
    await user.click(screen.getByRole('button', { name: /Stop generating/ }))
    expect(onStop).toHaveBeenCalledOnce()
  })
})
