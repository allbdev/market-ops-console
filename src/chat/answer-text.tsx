/**
 * AnswerText: the AI's answer in its serif "voice", rendered as plain text (never HTML).
 * Shows a blinking caret while the answer streams, and an ellipsis when it was stopped early.
 */

export interface AnswerTextProps {
  text: string
  /** Shows the caret: more text is on its way. */
  streaming: boolean
  /** Adds an ellipsis: the answer was cut short by the user. */
  truncated: boolean
}

/** The answer paragraph. Line breaks in the model output are kept (`pre-wrap`). */
export function AnswerText({ text, streaming, truncated }: AnswerTextProps) {
  return (
    <p className="font-ai text-[17px] leading-relaxed whitespace-pre-wrap text-ai-ink">
      {text}
      {truncated ? '…' : null}
      {streaming ? (
        <span
          aria-hidden="true"
          data-testid="streaming-caret"
          className="ml-0.5 inline-block h-[1em] w-0.5 animate-caret bg-ai motion-reduce:animate-none align-text-bottom"
        />
      ) : null}
    </p>
  )
}
