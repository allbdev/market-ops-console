/**
 * ChatEmptyState: what the assistant panel shows before the first question. Says what the
 * assistant can do and offers suggested questions, each one click away.
 */
import { Button } from '#/ui/button'
import { SUGGESTED_QUESTIONS } from './suggested-questions'

export interface ChatEmptyStateProps {
  /** Sends a suggested question. */
  onAsk: (question: string) => void
  /** The questions to offer. Defaults to the app's suggested questions. */
  questions?: ReadonlyArray<string>
}

/** An introduction and a list of suggested questions as buttons. */
export function ChatEmptyState({ onAsk, questions = SUGGESTED_QUESTIONS }: ChatEmptyStateProps) {
  return (
    <div className="flex flex-col gap-3">
      <p className="font-semibold">Ask a question about the markets you’re looking at.</p>
      <p className="text-sm text-ink-secondary">
        Answers stream in, cite the data they used, and say how sure they are. The assistant only knows the
        dataset.
      </p>
      <p className="text-xs font-semibold text-ink-muted">Try one of these</p>
      <ul className="flex flex-col gap-2">
        {questions.map((question) => (
          <li key={question}>
            <Button
              variant="outline"
              onClick={() => onAsk(question)}
              className="h-auto w-full justify-start border-line px-3 py-2 text-left font-normal whitespace-normal hover:border-action hover:bg-action-soft"
            >
              {question}
            </Button>
          </li>
        ))}
      </ul>
    </div>
  )
}
