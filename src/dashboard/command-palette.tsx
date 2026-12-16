/**
 * CommandPalette: the "Search ⌘K" button in the top bar and the dialog it opens, to jump
 * straight to any region, market or product, switch between the executive and analyst views,
 * or open the alert rules.
 *
 * Cmd+K (Ctrl+K off a Mac) opens it from anywhere on the dashboard. Moving there goes through
 * the same `DrillActions` as every other drill, so the period and the rest of the view are kept
 * and Back returns to where the user was. Products appear once the user starts typing: there
 * are 65 of them (every product in every market), too many to show before a search.
 */
import { SearchIcon } from 'lucide-react'
import { useEffect, useMemo, useState, useSyncExternalStore } from 'react'
import type { Dataset } from '#/contract/dataset'
import type { Scope } from '#/domain/scope'
import type { DashboardMode } from '#/state/view-state'
import { Button } from '#/ui/button'
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandHint,
  CommandInput,
  CommandItem,
  CommandList,
} from '#/ui/command'
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '#/ui/dialog'
import type { DrillActions } from './drill'
import { paletteEntries, paletteMatchScore } from './palette-entries'
import type { PaletteEntry } from './palette-entries'

export interface CommandPaletteProps {
  dataset: Dataset
  mode: DashboardMode
  actions: DrillActions
  onModeChange: (mode: DashboardMode) => void
  /** Opens the alert rules page, keeping the current view for the way back. */
  onOpenAlerts: () => void
  /** Starts open. For stories and tests; the app opens it with the button or the shortcut. */
  defaultOpen?: boolean
}

/** The trigger button and the palette dialog. Also listens for Cmd+K / Ctrl+K. */
export function CommandPalette({
  dataset,
  mode,
  actions,
  onModeChange,
  onOpenAlerts,
  defaultOpen = false,
}: CommandPaletteProps) {
  const [open, setOpen] = useState(defaultOpen)
  const [search, setSearch] = useState('')
  const entries = useMemo(() => paletteEntries(dataset), [dataset])
  const onMac = useIsMac()

  // A modifier shortcut, so it is safe to catch everywhere, even while typing in a field.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setOpen((wasOpen) => !wasOpen)
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [])

  const changeOpen = (nextOpen: boolean) => {
    setOpen(nextOpen)
    // The next opening starts with an empty search, not the last one.
    if (!nextOpen) setSearch('')
  }

  /** Closes the palette, then runs the chosen command. */
  const run = (command: () => void) => {
    changeOpen(false)
    command()
  }
  const goTo = (scope: Scope) => run(() => actions.drillTo(scope))
  const searching = search.trim() !== ''

  return (
    <Dialog open={open} onOpenChange={changeOpen}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          aria-keyshortcuts="Meta+K Control+K"
          className="gap-2 text-ink-secondary"
        >
          <SearchIcon aria-hidden="true" className="size-3.5" />
          Search <span className="sr-only">markets and products</span>
          <kbd
            aria-hidden="true"
            className="rounded border border-line bg-surface-subtle px-1 font-sans text-[11px]"
          >
            {onMac ? '⌘K' : 'Ctrl K'}
          </kbd>
        </Button>
      </DialogTrigger>

      <DialogContent showCloseButton={false} className="gap-0 overflow-hidden p-0">
        <DialogTitle className="sr-only">Search markets and products</DialogTitle>
        <DialogDescription className="sr-only">
          Type to filter. Use the arrow keys to choose and Enter to go there.
        </DialogDescription>
        <Command
          label="Search markets and products"
          filter={(_value, query, keywords) => paletteMatchScore(query, keywords ?? [])}
        >
          <CommandInput
            value={search}
            onValueChange={setSearch}
            placeholder="Search a region, market or product"
          />
          <CommandEmpty>Nothing matches “{search}”.</CommandEmpty>
          <CommandList label="Results">
            <EntryGroup heading="Go to" entries={entries.places} onSelect={goTo} />
            <EntryGroup heading="Markets" entries={entries.markets} onSelect={goTo} />
            {searching ? <EntryGroup heading="Products" entries={entries.products} onSelect={goTo} /> : null}
            <CommandGroup heading="Views">
              <CommandItem
                value="view:executive"
                keywords={['Executive view', 'overview', 'mode']}
                onSelect={() => run(() => onModeChange('executive'))}
              >
                Executive view
                {mode === 'executive' ? <CommandHint>Current</CommandHint> : null}
              </CommandItem>
              <CommandItem
                value="view:analyst"
                keywords={['Analyst view', 'deep dive', 'mode']}
                onSelect={() => run(() => onModeChange('analyst'))}
              >
                Analyst view
                {mode === 'analyst' ? <CommandHint>Current</CommandHint> : null}
              </CommandItem>
              <CommandItem
                value="view:alerts"
                keywords={['Alert rules', 'threshold', 'alerts']}
                onSelect={() => run(onOpenAlerts)}
              >
                Alert rules
              </CommandItem>
            </CommandGroup>
          </CommandList>
        </Command>
      </DialogContent>
    </Dialog>
  )
}

/** One group of destinations, each matched by its label and its keywords. */
function EntryGroup({
  heading,
  entries,
  onSelect,
}: {
  heading: string
  entries: Array<PaletteEntry>
  onSelect: (scope: Scope) => void
}) {
  return (
    <CommandGroup heading={heading}>
      {entries.map((entry) => (
        <CommandItem
          key={entry.id}
          value={entry.id}
          keywords={[entry.label, ...entry.keywords]}
          onSelect={() => onSelect(entry.scope)}
        >
          {entry.label}
          <CommandHint>{entry.hint}</CommandHint>
        </CommandItem>
      ))}
    </CommandGroup>
  )
}

/**
 * True on Apple platforms, where the shortcut is ⌘K. The server can't know, so it renders the
 * Ctrl version and the browser corrects it after hydration without a mismatch.
 */
function useIsMac(): boolean {
  return useSyncExternalStore(
    subscribeToNothing,
    () => /Mac|iPhone|iPad/.test(navigator.platform),
    () => false,
  )
}

function subscribeToNothing() {
  return () => {}
}
