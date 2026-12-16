/**
 * UserQuestion: the user's own question in the conversation, as a dark bubble on the right.
 * Screen readers hear "You asked:" first, since the bubble's position says that visually.
 */

/** One question bubble. */
export function UserQuestion({ question }: { question: string }) {
  return (
    <p className="max-w-[85%] self-end rounded-[14px_14px_4px_14px] bg-ink px-3.5 py-2.5 text-white">
      <span className="sr-only">You asked: </span>
      {question}
    </p>
  )
}
