/**
 * UserQuestion: the user's own question in the conversation, as a dark bubble on the right.
 * Screen readers hear "You asked:" first, since the bubble's position says that visually.
 *
 * The bubble can take focus from code (never from Tab): after a suggested question, the panel
 * moves focus here, because the suggestion button the user pressed has disappeared.
 */
import type { Ref } from 'react'

export interface UserQuestionProps {
  question: string
  /** Lets the panel focus the question it just asked. */
  ref?: Ref<HTMLParagraphElement>
}

/** One question bubble. */
export function UserQuestion({ question, ref }: UserQuestionProps) {
  return (
    <p
      ref={ref}
      tabIndex={-1}
      className="max-w-[85%] self-end rounded-[14px_14px_4px_14px] bg-ink px-3.5 py-2.5 text-white outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
    >
      <span className="sr-only">You asked: </span>
      {question}
    </p>
  )
}
