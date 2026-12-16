/** Stories for Command: the full list, a filtered list, and no matches. */
import { expect } from 'storybook/test'
import preview from '../../.storybook/preview'
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandHint,
  CommandInput,
  CommandItem,
  CommandList,
} from './command'

const MARKETS = [
  { id: 'de', name: 'Germany', iso: 'DEU' },
  { id: 'fr', name: 'France', iso: 'FRA' },
  { id: 'it', name: 'Italy', iso: 'ITA' },
]

const meta = preview.meta({
  component: Command,
  render: () => (
    <Command label="Search markets" className="w-[360px] rounded-xl border border-line">
      <CommandInput placeholder="Search a market" />
      <CommandEmpty>Nothing matches.</CommandEmpty>
      <CommandList>
        <CommandGroup heading="Markets">
          {MARKETS.map((market) => (
            <CommandItem key={market.id} value={market.id} keywords={[market.name, market.iso]}>
              {market.name}
              <CommandHint>Europe</CommandHint>
            </CommandItem>
          ))}
        </CommandGroup>
      </CommandList>
    </Command>
  ),
})

export const Default = meta.story({})

/** Typing filters the list; an ISO code matches too. */
export const Filtered = meta.story({
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole('combobox'), 'fra')
    await expect(canvas.getAllByRole('option')).toHaveLength(1)
  },
})

export const NoResults = meta.story({
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole('combobox'), 'atlantis')
    await expect(canvas.getByText('Nothing matches.')).toBeInTheDocument()
  },
})
