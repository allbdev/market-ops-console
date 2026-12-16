/**
 * FormErrorSummary: the box at the top of a form that lists what to fix after a failed submit,
 * each item a link that moves focus to the field.
 *
 * The form moves focus to this box when a submit fails, so a screen-reader user hears how many
 * problems there are before hunting for them, and a sighted user sees them all at once.
 *
 * It is a labelled group, not `role="alert"`. Focus already makes the screen reader read it; as
 * an alert it was also announced when it appeared and again on every update, so VoiceOver read
 * it three times. On focus VoiceOver reads a group's name only, so the list of problems is also
 * its description: the user hears the count and then each problem.
 */
import { CircleAlert } from 'lucide-react'
import { useId } from 'react'
import type { MouseEvent, Ref } from 'react'

/** One problem: the message and the id of the control to fix. */
export interface FormProblem {
  fieldId: string
  message: string
}

export interface FormErrorSummaryProps {
  problems: ReadonlyArray<FormProblem>
  /** Lets the form focus the summary when a submit fails. */
  ref?: Ref<HTMLDivElement>
}

/** Lists the form's problems as links to the fields. Renders nothing when there are none. */
export function FormErrorSummary({ problems, ref }: FormErrorSummaryProps) {
  const listId = useId()
  if (problems.length === 0) return null
  const heading =
    problems.length === 1
      ? 'Fix 1 problem to save the rule'
      : `Fix ${problems.length} problems to save the rule`

  return (
    <div
      ref={ref}
      tabIndex={-1}
      role="group"
      aria-labelledby="form-error-summary-heading"
      aria-describedby={listId}
      className="rounded-lg border border-status-off bg-status-off-soft p-3 outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <p
        id="form-error-summary-heading"
        className="flex items-center gap-1.5 text-[13px] font-semibold text-status-off"
      >
        <CircleAlert aria-hidden="true" className="size-4 shrink-0" />
        {heading}
      </p>
      <ul id={listId} className="mt-1.5 flex flex-col gap-1 pl-6 text-[13px]">
        {problems.map((problem) => (
          <li key={problem.fieldId} className="list-disc">
            <a
              href={`#${problem.fieldId}`}
              onClick={(event) => focusField(event, problem.fieldId)}
              className="text-ink underline underline-offset-2 hover:text-action"
            >
              {problem.message}
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}

/** Focuses the field itself; following the `#id` link alone would only scroll to it. */
function focusField(event: MouseEvent<HTMLAnchorElement>, fieldId: string) {
  const field = document.getElementById(fieldId)
  if (field === null) return
  event.preventDefault()
  field.focus()
}
