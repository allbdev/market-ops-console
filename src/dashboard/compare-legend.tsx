/**
 * CompareLegend: the list of compared markets under the radar. Each entry shows the market's
 * line sample and name, with a button to take it out of the comparison. The last market can't
 * be removed, because an empty radar shows nothing.
 */
import { XIcon } from 'lucide-react'
import { Button } from '#/ui/button'
import { SeriesSwatch } from './series-swatch'

export interface CompareLegendEntry {
  marketId: string
  name: string
}

export interface CompareLegendProps {
  /** The compared markets, in comparison order (which sets each one's style). */
  entries: ReadonlyArray<CompareLegendEntry>
  onRemove: (marketId: string) => void
}

/** One chip per compared market, with its line sample and a remove button. */
export function CompareLegend({ entries, onRemove }: CompareLegendProps) {
  const onlyOneLeft = entries.length <= 1
  return (
    <ul aria-label="Compared markets" className="flex flex-wrap gap-2">
      {entries.map((entry, index) => (
        <li
          key={entry.marketId}
          className="flex items-center gap-1.5 rounded-full border border-line bg-surface py-0.5 pr-0.5 pl-2.5 text-xs"
        >
          <SeriesSwatch index={index} />
          <span className="font-medium text-ink">{entry.name}</span>
          <Button
            variant="ghost"
            size="sm"
            className="size-7 rounded-full px-0"
            aria-label={`Remove ${entry.name} from the comparison`}
            disabled={onlyOneLeft}
            onClick={() => onRemove(entry.marketId)}
          >
            <XIcon aria-hidden="true" className="size-3.5" />
          </Button>
        </li>
      ))}
    </ul>
  )
}
