/** Tests for Command: filters as you type, matches keywords, and runs an item on Enter. */
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandHint,
  CommandInput,
  CommandItem,
  CommandList,
} from './command'

function renderCommand(onSelect = vi.fn()) {
  render(
    <Command label="Search markets">
      <CommandInput placeholder="Search" />
      <CommandEmpty>Nothing matches.</CommandEmpty>
      <CommandList>
        <CommandGroup heading="Markets">
          <CommandItem value="de" keywords={['Germany', 'DEU']} onSelect={() => onSelect('de')}>
            Germany
            <CommandHint>Europe</CommandHint>
          </CommandItem>
          <CommandItem value="fr" keywords={['France', 'FRA']} onSelect={() => onSelect('fr')}>
            France
            <CommandHint>Europe</CommandHint>
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </Command>,
  )
  return onSelect
}

describe('Command', () => {
  it('filters the options as you type, by keyword too', async () => {
    const user = userEvent.setup()
    renderCommand()
    expect(screen.getAllByRole('option')).toHaveLength(2)
    await user.type(screen.getByRole('combobox'), 'deu')
    expect(screen.getAllByRole('option')).toHaveLength(1)
    expect(screen.getByRole('option')).toHaveTextContent('Germany')
  })

  it('runs the highlighted option on Enter, and says when nothing matches', async () => {
    const user = userEvent.setup()
    const onSelect = renderCommand()
    await user.type(screen.getByRole('combobox'), 'fra{Enter}')
    expect(onSelect).toHaveBeenCalledWith('fr')

    await user.clear(screen.getByRole('combobox'))
    await user.type(screen.getByRole('combobox'), 'atlantis')
    expect(screen.getByText('Nothing matches.')).toBeInTheDocument()
  })
})
