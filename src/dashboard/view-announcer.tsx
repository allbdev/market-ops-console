/**
 * ViewAnnouncer: a visually hidden polite live region that tells screen-reader users what the
 * dashboard now shows after a drill, a Back or a period change ("Showing Germany, May 2026").
 *
 * The dashboard is one page whose content changes in place, so without this a screen reader
 * hears nothing when a map country or a breadcrumb is followed. It stays silent on first load:
 * the page title and h1 already say where the user is.
 *
 * During a month replay it is `quiet`: the text still follows the view, but the region stops
 * being live, so a screen reader isn't read twelve months in a row. When the replay ends the
 * text is already the final view, so nothing is read twice (the replay button says how it
 * ended).
 */
import { useState } from 'react'

export interface ViewAnnouncerProps {
  /** What is on screen now, e.g. "Germany, May 2026". */
  view: string
  /** Hold announcements back, e.g. while a replay steps through the months. */
  quiet?: boolean
}

/** Speaks `Showing <view>` whenever `view` changes after the first render, unless `quiet`. */
export function ViewAnnouncer({ view, quiet = false }: ViewAnnouncerProps) {
  const [firstView] = useState(view)
  const [hasChanged, setHasChanged] = useState(false)
  // Adjusting state while rendering (React's documented pattern for "derive from a change"),
  // so the very first view is never announced but a return to it later is.
  if (!hasChanged && view !== firstView) setHasChanged(true)

  return (
    <div role={quiet ? undefined : 'status'} aria-live={quiet ? 'off' : 'polite'} className="sr-only">
      {hasChanged ? `Showing ${view}` : ''}
    </div>
  )
}
