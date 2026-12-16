/**
 * AskedAbout: a small note under a question saying which dashboard view it was asked about.
 *
 * The assistant answers about the view on screen, and the user can drill elsewhere while the
 * conversation stays. Without the note, an older answer about Germany would sit under a header
 * now saying "Answering about Italy", and could be read as being about Italy.
 */

export interface AskedAboutProps {
  /** How the view read on screen when the question was asked, e.g. "Germany, May 2026". */
  label: string
}

/** "Asked about Germany, May 2026", aligned with the question bubble above it. */
export function AskedAbout({ label }: AskedAboutProps) {
  return <p className="-mt-2 self-end text-xs text-ink-muted">Asked about {label}</p>
}
