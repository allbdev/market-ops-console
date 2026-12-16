/**
 * FormField: one labelled form control with its hint and its error message underneath.
 *
 * It owns the wiring every field needs for screen readers: the label points at the control,
 * and the control gets `aria-invalid` and `aria-describedby` (the hint, then the error), passed
 * to `children` as props to spread on the control.
 */
import { CircleAlert } from 'lucide-react'
import type { ReactNode } from 'react'
import { Label } from '#/ui/label'

/** The props a field hands its control. */
export interface FieldControlProps {
  id: string
  'aria-invalid': boolean
  'aria-describedby': string | undefined
}

export interface FormFieldProps {
  /** The control's id, which the label points at. */
  id: string
  label: string
  /** A short help text that stays visible, e.g. the allowed range. */
  hint?: string
  /** The validation message, shown only while the field is invalid. */
  error?: string
  children: (control: FieldControlProps) => ReactNode
}

/** A label, a control, and the hint and error that describe it. */
export function FormField({ id, label, hint, error, children }: FormFieldProps) {
  const hintId = hint === undefined ? undefined : `${id}-hint`
  const errorId = error === undefined ? undefined : `${id}-error`
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined

  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children({ id, 'aria-invalid': error !== undefined, 'aria-describedby': describedBy })}
      {hint === undefined ? null : (
        <p id={hintId} className="text-xs text-ink-muted">
          {hint}
        </p>
      )}
      <FieldError id={errorId} message={error} />
    </div>
  )
}

/** A field's error message, with an icon so it isn't told by red alone. Renders nothing when valid. */
export function FieldError({ id, message }: { id: string | undefined; message: string | undefined }) {
  if (message === undefined) return null
  return (
    <p id={id} className="flex items-center gap-1.5 text-xs font-medium text-status-off">
      <CircleAlert aria-hidden="true" className="size-3.5 shrink-0" />
      {message}
    </p>
  )
}
