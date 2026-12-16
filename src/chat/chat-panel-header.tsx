/**
 * ChatPanelHeader: the top of the assistant panel. Names the panel and shows what the
 * assistant is answering about (the dashboard's current scope and period).
 */
import { Badge } from '#/ui/badge'
import { SparkIcon } from './icons'

export interface ChatPanelHeaderProps {
  /** What the dashboard is showing, e.g. "Germany, Mar 2026". */
  contextLabel: string
}

/** The panel's heading and its "Answering about" context chip. */
export function ChatPanelHeader({ contextLabel }: ChatPanelHeaderProps) {
  return (
    <div className="flex flex-col gap-2 border-b border-line px-5 py-4">
      <h2 className="inline-flex items-center gap-2 text-[15px] font-semibold">
        <span className="text-ai">
          <SparkIcon size={18} />
        </span>
        Assistant
      </h2>
      <p className="flex items-center gap-1.5 text-xs text-ink-secondary">
        <span className="text-ink-muted">Answering about</span>
        <Badge>{contextLabel}</Badge>
      </p>
    </div>
  )
}
