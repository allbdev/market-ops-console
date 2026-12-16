/** Tests for ChatPanelHeader: the heading and the context chip. */
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { ChatPanelHeader } from './chat-panel-header'

describe('ChatPanelHeader', () => {
  it('names the panel and shows what it is answering about', () => {
    render(<ChatPanelHeader contextLabel="Germany, Mar 2026" />)
    expect(screen.getByRole('heading', { level: 2, name: 'Assistant' })).toBeInTheDocument()
    expect(screen.getByText('Answering about').parentElement).toHaveTextContent('Germany, Mar 2026')
  })
})
